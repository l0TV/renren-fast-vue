<template>
    <div>
        <el-tree :data="treeData" :props="defaultProps" :expand-on-click-node="false" node-key="catId" ref="tree"
            @node-click="nodeClicked">
        </el-tree>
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
            }
        };
    },
    methods: {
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
        },
        nodeClicked(data, node, component) {
            // console.log(data, node, component)
            this.$emit("tree-node-clicked", data, node, component);
            this.$emit("tree-node-click", data, node, component);
        }
    },
    created() {
        this.getCategoryData();
    },
};
</script>