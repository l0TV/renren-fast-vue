<template>
  <div>
    <el-upload action="" :data="dataObj" list-type="picture-card" :file-list="fileList" :before-upload="beforeUpload"
      :on-remove="handleRemove" :on-success="handleUploadSuccess" :on-preview="handlePreview" :limit="maxCount"
      :on-exceed="handleExceed" :http-request="uploadWithPresignedUrl">
      <i class="el-icon-plus"></i>
    </el-upload>
    <el-dialog :visible.sync="dialogVisible">
      <img width="100%" :src="dialogImageUrl" alt />
    </el-dialog>
  </div>
</template>
<script>
import axios from "axios";
import { policy } from "./policy";
export default {
  name: "multiUpload",
  props: {
    //图片属性数组
    value: Array,
    //最大上传图片数量
    maxCount: {
      type: Number,
      default: 30
    }
  },
  data() {
    return {
      uploadAddress: "",
      dataObj: {},
      // dataObj: {
      //   policy: "",
      //   signature: "",
      //   key: "",
      //   ossaccessKeyId: "",
      //   dir: "",
      //   host: "",
      //   uuid: ""
      // },
      dialogVisible: false,
      dialogImageUrl: null
    };
  },
  computed: {
    fileList() {
      let fileList = [];
      for (let i = 0; i < this.value.length; i++) {
        fileList.push({ url: this.value[i] });
      }

      return fileList;
    }
  },
  mounted() { },
  methods: {
    async uploadWithPresignedUrl(options) {
      const { file } = options

      try {
        // 1. 调用你的后端接口，为这个文件生成预签名 URL
        const result = await this.getPresignedUrl(file.name)
        const presignedUrl = result.uploadUrl;
        const cdnAddress = result.cdnAddress;

        // 2. 直接用 PUT 请求上传文件到预签名 URL
        const response = await axios.put(presignedUrl, file, {
          headers: {
            'Content-Type': file.type
          },
          onUploadProgress: (progressEvent) => {
            options.onProgress({
              percent: (progressEvent.loaded / progressEvent.total) * 100
            })
          }
        })
        // 3. 构造返回数据，模拟 Element UI 的响应格式
        // 关键：把 key 和 url 信息放到 res 中传给 onSuccess
        const res = {
          key: result.key,  // 文件的存储路径
          url: cdnAddress + '/' + result.key,  // 完整的访问 URL
          name: file.name,
          size: file.size
        }
        options.onSuccess(res, file)
      } catch (error) {
        options.onError(error)
      }
    },

    async getPresignedUrl(fileName) {
      const { data } = await this.$http({
        url: this.$http.adornUrl('/third-party/oss/policy'),
        method: 'get',
        params: this.$http.adornParams({ fileName })
      })
      // 注意：$http 返回的数据结构可能不同，根据你项目的封装调整
      return data
    },

    emitInput(fileList) {
      let value = [];
      for (let i = 0; i < fileList.length; i++) {
        value.push(fileList[i].url);
      }
      this.$emit("input", value);
    },
    handleRemove(file, fileList) {
      this.emitInput(fileList);
    },
    handlePreview(file) {
      this.dialogVisible = true;
      this.dialogImageUrl = file.url;
    },
    beforeUpload(file) {
      if (file.size > 5 * 1024 * 1024) {
        this.$message.error("图片不能超过5M");
        return false;
      }
      return true;
    },
    handleUploadSuccess(res, file) {
      const value = [...this.value];

      value.push(res.url);

      this.$emit("input", value);
    },
    handleExceed(files, fileList) {
      this.$message({
        message: "最多只能上传" + this.maxCount + "张图片",
        type: "warning",
        duration: 1000
      });
    }
  }
};
</script>
<style></style>
