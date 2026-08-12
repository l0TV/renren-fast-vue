<template>
  <div>
    <el-button type="primary" size="medium" @click="createFirstCategory" plain>添加一级分类</el-button>
    <el-button type="danger" size="medium" @click="batchDelete" plain>批量删除</el-button>
    <el-tree :data="treeData" :props="defaultProps" :expand-on-click-node="false" show-checkbox node-key="catId"
      ref="tree" v-bind:default-expanded-keys="expandKeys">
      <span class="custom-tree-node" slot-scope="{ node, data }">
        <span>{{ node.label }}</span>
        <span>
          <el-button type="text" size="mini" v-if="node.level <= 2" @click="() => append(node, data)">
            Append
          </el-button>
          <el-button type="text" size="mini" @click="() => edit(node, data)">
            Edit
          </el-button>
          <el-button type="text" size="mini" v-if="data.subCategoryList.length == 0" @click="() => remove(node, data)">
            Delete
          </el-button>
        </span>
      </span>
    </el-tree>
    <el-dialog title="创建新的分类类别" :visible.sync="dialogCreateFormVisible" :close-on-click-modal="false">
      <el-form :model="form">
        <el-form-item label="类别名称">
          <el-input v-model="form.name" autocomplete="off"></el-input>
        </el-form-item>
        <el-form-item label="类别图标">
          <el-input v-model="form.icon" autocomplete="off"></el-input>
        </el-form-item>
        <el-form-item label="类别单位">
          <el-input v-model="form.productUnit" autocomplete="off"></el-input>
        </el-form-item>
        <el-form-item label="排序优先级">
          <el-input v-model="form.sort" autocomplete="off"></el-input>
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button @click="dialogCreateFormVisible = false">取 消</el-button>
        <el-button type="primary" @click="submitNewCategory">确 定</el-button>
      </div>
    </el-dialog>
    <el-dialog title="修改类别信息" :visible.sync="dialogUpdateFormVisible" :close-on-click-modal="false">
      <el-form :model="form">
        <el-form-item label="类别名称">
          <el-input v-model="form.name" autocomplete="off"></el-input>
        </el-form-item>
        <el-form-item label="类别图标">
          <el-input v-model="form.icon" autocomplete="off"></el-input>
        </el-form-item>
        <el-form-item label="类别单位">
          <el-input v-model="form.productUnit" autocomplete="off"></el-input>
        </el-form-item>
        <el-form-item label="排序优先级">
          <el-input v-model="form.sort" autocomplete="off"></el-input>
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button @click="dialogUpdateFormVisible = false">取 消</el-button>
        <el-button type="primary" @click="updateCategory">确 定</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
export default {
  data() {
    return {
      treeData: [],
      defaultProps: {
        children: 'subCategoryList',
        label: 'name'
      },
      expandKeys: [],
      dialogCreateFormVisible: false,
      dialogUpdateFormVisible: false,
      form: {}
    };
  },
  methods: {
    initFormData() {
      this.form = {
        catId: null,
        name: "",
        showStatus: 1,
        sort: 0,
        parentCid: 0,
        catLevel: 0,
        icon: "",
        productUnit: "",
        productCount: 0
      }
    },

    append(node, data) {
      this.dialogCreateFormVisible = true;
      this.initFormData();
      this.form.parentCid = data.catId;
      this.form.catLevel = data.catLevel + 1;
    },

    createFirstCategory() {
      this.dialogCreateFormVisible = true;
      this.initFormData();
      this.form.parentCid = 0;
      this.form.catLevel = 1;
    },

    submitNewCategory() {
      this.$http({
        url: this.$http.adornUrl(`/product/category/save`),
        method: 'post',
        data: this.$http.adornData(this.form, false)
      }).then(() => {
        this.$message({
          type: 'success',
          message: '创建分类成功'
        });
        this.getCategoryData();
        this.expandKeys = [this.form.parentCid];
      }).catch(() => {
        this.$message({
          type: 'info',
          message: '创建分类失败'
        });
      })
      this.dialogCreateFormVisible = false;
    },

    edit(node, data) {
      this.initFormData();
      this.$http({
        url: this.$http.adornUrl(`/product/category/info/${data.catId}`),
        method: 'get',
      }).then(({ data }) => {
        this.dialogUpdateFormVisible = true;
        this.form.catId = data.category.catId;
        this.form.parentCid = data.category.parentCid;
        this.form.catLevel = data.category.catLevel;
        this.form.name = data.category.name;
        this.form.icon = data.category.icon;
        this.form.productUnit = data.category.productUnit;
        this.form.sort = data.category.sort;
      }).catch(() => {
        this.$message({
          type: 'info',
          message: '获取类别信息失败'
        });
      })
    },

    updateCategory() {
      this.$http({
        url: this.$http.adornUrl(`/product/category/update`),
        method: 'post',
        data: this.$http.adornData(this.form, false)
      }).then(() => {
        this.$message({
          type: 'success',
          message: '修改分类信息成功'
        });
        this.getCategoryData();
        this.expandKeys = [this.form.parentCid];
      }).catch(() => {
        this.$message({
          type: 'info',
          message: '修改分类信息失败'
        });
      })
      this.dialogUpdateFormVisible = false;
    },

    remove(node, data) {
      let curId = data.catId;
      let parentCid = data.parentCid;
      this.$confirm(`此操作将删除“${data.name}”类别, 是否继续?`, '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        this.$http({
          url: this.$http.adornUrl(`/product/category/delete`),
          method: 'post',
          data: this.$http.adornData([curId], false)
        }).then(() => {
          this.$message({
            type: 'success',
            message: '删除成功'
          });
          this.getCategoryData();
          this.expandKeys = [parentCid];
          console.log(this.expandKeys);
        }).catch(() => {
          this.$message({
            type: 'info',
            message: '删除失败'
          });
        })
      }).catch(() => {
        this.$message({
          type: 'info',
          message: '已取消删除'
        });
      });
      console.log(node, data);
    },

    batchDelete() {
      let checked = this.$refs.tree.getCheckedNodes();
      let toDelete = [];
      let toDeleteName = [];
      for (let i = 0; i < checked.length; i++) {
        toDelete.push(checked[i].catId);
        toDeleteName.push(checked[i].name);
      }
      this.$confirm(`此操作将删除“${toDeleteName.join("，")}”类别, 是否继续?`, '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        this.$http({
          url: this.$http.adornUrl(`/product/category/delete`),
          method: 'post',
          data: this.$http.adornData(toDelete, false)
        }).then(() => {
          this.$message({
            type: 'success',
            message: '删除成功'
          });
          this.getCategoryData();
        }).catch(() => {
          this.$message({
            type: 'info',
            message: '删除失败'
          });
        })
      }).catch(() => {
        this.$message({
          type: 'info',
          message: '已取消删除'
        });
      });
    },

    getCategoryData() {
      return this.$http({
        url: this.$http.adornUrl('/product/category/list-tree'),
        method: 'get'
      }).then(
        ({ data }) => {
          console.log("获取分类数据成功", data);
          this.treeData = data.data;
        }
      ).catch(() => {
        this.$message({
          type: 'info',
          message: '获取分类数据失败'
        });
      })
    }
  },
  created() {
    this.getCategoryData();
  },
};
</script>