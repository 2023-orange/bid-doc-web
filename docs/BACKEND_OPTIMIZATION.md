# 部门管理界面优化 - 后端对接文档

## 概述

前端已完成部门管理界面的优化改造，需要后端增加两个统计字段的支持。

## 新增字段需求

### 1. memberCount（部门直属人数）

- **字段说明**：部门直属的启用状态用户数量（不包含下级部门的用户）
- **类型**：`Integer`
- **默认值**：`0`
- **计算规则**：
  - 统计 `user.dept_id = department.id` 且 `user.status = 1` 的用户数
  - 仅统计直属该部门的用户，不包含子部门用户

### 2. projectCount（进行中项目数）

- **字段说明**：该部门关联的进行中项目数量
- **类型**：`Integer`
- **默认值**：`0`
- **计算规则**：
  - 统计 `project.dept_id = department.id` 且 `project.status` 为进行中状态的项目数
  - 具体状态值请根据项目表定义调整（如 `status = 1` 或 `status IN ('ACTIVE', 'IN_PROGRESS')`）

---

## API 返回格式

### GET /api/departments

**响应示例**：

```json
[
  {
    "id": "1",
    "name": "技术部",
    "parentId": null,
    "parentName": null,
    "level": 1,
    "sortOrder": 1,
    "managerUserId": "10001",
    "status": 1,
    "remark": "负责技术研发",
    "createdAt": "2024-01-01T10:00:00",
    "updatedAt": "2024-06-15T15:30:00",
    "hasChildren": true,
    "memberCount": 15,     // ✅ 新增字段
    "projectCount": 8,      // ✅ 新增字段
    "children": [
      {
        "id": "2",
        "name": "前端组",
        "parentId": "1",
        "parentName": "技术部",
        "level": 2,
        "sortOrder": 1,
        "managerUserId": "10002",
        "status": 1,
        "remark": null,
        "createdAt": "2024-01-01T10:05:00",
        "updatedAt": "2024-06-01T09:20:00",
        "hasChildren": false,
        "memberCount": 5,   // ✅ 新增字段
        "projectCount": 3,   // ✅ 新增字段
        "children": []
      }
    ]
  }
]
```

---

## 后端实现方案

### 方案一：实时计算（推荐用于小规模数据）

每次查询部门树时，通过子查询或关联查询实时统计。

#### SQL 示例（MySQL）

```sql
SELECT 
    d.id,
    d.name,
    d.parent_id,
    d.level,
    d.sort_order,
    d.manager_user_id,
    d.status,
    d.remark,
    d.created_at,
    d.updated_at,
    -- 部门直属启用用户数
    (SELECT COUNT(*) 
     FROM user u 
     WHERE u.dept_id = d.id 
       AND u.status = 1
       AND u.deleted_at IS NULL
    ) AS member_count,
    -- 部门进行中项目数（假设 status = 1 表示进行中）
    (SELECT COUNT(*) 
     FROM project p 
     WHERE p.dept_id = d.id 
       AND p.status = 1
       AND p.deleted_at IS NULL
    ) AS project_count
FROM department d
WHERE d.deleted_at IS NULL
ORDER BY d.level ASC, d.sort_order ASC;
```

#### MyBatis XML 示例

```xml
<select id="selectDepartmentTree" resultMap="DepartmentTreeResultMap">
    SELECT 
        d.id,
        d.name,
        d.parent_id,
        d.level,
        d.sort_order,
        d.manager_user_id,
        d.status,
        d.remark,
        d.created_at,
        d.updated_at,
        (SELECT COUNT(*) 
         FROM user u 
         WHERE u.dept_id = d.id 
           AND u.status = 1
           AND u.deleted_at IS NULL
        ) AS member_count,
        (SELECT COUNT(*) 
         FROM project p 
         WHERE p.dept_id = d.id 
           AND p.status = 1
           AND p.deleted_at IS NULL
        ) AS project_count
    FROM department d
    WHERE d.deleted_at IS NULL
    ORDER BY d.level ASC, d.sort_order ASC
</select>

<resultMap id="DepartmentTreeResultMap" type="com.bidoc.entity.Department">
    <id property="id" column="id"/>
    <result property="name" column="name"/>
    <result property="parentId" column="parent_id"/>
    <result property="level" column="level"/>
    <result property="sortOrder" column="sort_order"/>
    <result property="managerUserId" column="manager_user_id"/>
    <result property="status" column="status"/>
    <result property="remark" column="remark"/>
    <result property="createdAt" column="created_at"/>
    <result property="updatedAt" column="updated_at"/>
    <result property="memberCount" column="member_count"/>
    <result property="projectCount" column="project_count"/>
</resultMap>
```

#### Java Entity 示例

```java
@Data
@TableName("department")
public class Department implements Serializable {
    private String id;
    private String name;
    private String parentId;
    private Integer level;
    private Integer sortOrder;
    private String managerUserId;
    private Integer status;
    private String remark;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    
    // ✅ 新增字段（非数据库字段，通过查询计算）
    @TableField(exist = false)
    private Integer memberCount;
    
    @TableField(exist = false)
    private Integer projectCount;
    
    @TableField(exist = false)
    private List<Department> children;
}
```

---

### 方案二：定时缓存（推荐用于大规模数据）

如果部门数量较多（超过 1000 个），可在 `department` 表中增加冗余字段，通过定时任务更新。

#### 数据库字段扩展

```sql
ALTER TABLE department 
ADD COLUMN member_count INT DEFAULT 0 COMMENT '直属启用用户数',
ADD COLUMN project_count INT DEFAULT 0 COMMENT '进行中项目数';

-- 创建索引以提高统计性能
CREATE INDEX idx_user_dept_status ON user(dept_id, status);
CREATE INDEX idx_project_dept_status ON project(dept_id, status);
```

#### 定时更新任务（Spring Scheduled）

```java
@Component
public class DepartmentStatsScheduler {
    
    @Autowired
    private DepartmentMapper departmentMapper;
    
    @Autowired
    private UserMapper userMapper;
    
    @Autowired
    private ProjectMapper projectMapper;
    
    /**
     * 每小时更新一次部门统计数据
     */
    @Scheduled(cron = "0 0 * * * ?")
    public void updateDepartmentStats() {
        List<Department> departments = departmentMapper.selectList(null);
        
        for (Department dept : departments) {
            // 统计直属启用用户数
            Integer memberCount = userMapper.selectCount(
                new LambdaQueryWrapper<User>()
                    .eq(User::getDeptId, dept.getId())
                    .eq(User::getStatus, 1)
            );
            
            // 统计进行中项目数
            Integer projectCount = projectMapper.selectCount(
                new LambdaQueryWrapper<Project>()
                    .eq(Project::getDeptId, dept.getId())
                    .eq(Project::getStatus, 1) // 根据实际状态值调整
            );
            
            // 更新部门统计字段
            departmentMapper.update(null,
                new LambdaUpdateWrapper<Department>()
                    .eq(Department::getId, dept.getId())
                    .set(Department::getMemberCount, memberCount)
                    .set(Department::getProjectCount, projectCount)
            );
        }
    }
    
    /**
     * 单个部门的实时更新（用于用户/项目变更时触发）
     */
    public void updateDepartmentStatsById(String deptId) {
        // 实现同上，针对单个部门
    }
}
```

---

## 触发更新的时机（方案二）

如果使用缓存方案，建议在以下操作时触发统计更新：

1. **用户相关**：
   - 新增用户时
   - 修改用户部门时
   - 修改用户状态时（启用/禁用）
   - 删除用户时

2. **项目相关**：
   - 新增项目时
   - 修改项目部门时
   - 修改项目状态时
   - 删除项目时

---

## 性能对比

| 方案 | 优点 | 缺点 | 适用场景 |
|------|------|------|---------|
| **实时计算** | 数据实时准确；无需维护冗余字段 | 查询性能略低；子查询较多 | 部门数 < 500；用户/项目变更频繁 |
| **定时缓存** | 查询性能高；无子查询开销 | 数据有延迟；需维护更新逻辑 | 部门数 > 500；对实时性要求不高 |

---

## 前端兼容处理

前端已做好容错处理，即使后端未返回这两个字段，也会显示 `0`：

```typescript
memberCount: Number(item.memberCount) || 0,
projectCount: Number(item.projectCount) || 0,
```

因此后端可以逐步实现，不会影响前端正常展示。

---

## 测试验证

### 测试用例

1. **空部门**：部门下无用户和项目，应显示 `0 | 0`
2. **有用户无项目**：应正确显示用户数，项目显示 `0`
3. **有项目无用户**：应正确显示项目数，用户显示 `0`
4. **禁用用户**：禁用状态的用户不计入统计
5. **已完成项目**：非进行中状态的项目不计入统计
6. **子部门独立**：父部门的统计不包含子部门数据

### Postman 测试

```bash
GET http://localhost:8080/api/departments
Authorization: Bearer {token}
```

**预期响应**：每个部门节点都包含 `memberCount` 和 `projectCount` 字段。

---

## 联系方式

如有疑问，请联系前端负责人。
