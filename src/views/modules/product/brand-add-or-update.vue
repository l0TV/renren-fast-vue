<template>
  <el-dialog :title="!dataForm.brandId ? '新增' : '修改'" :close-on-click-modal="false" :visible.sync="visible"
    @closed="handleDialogClosed">
    <el-form :model="dataForm" :rules="dataRule" ref="dataForm" @keyup.enter.native="dataFormSubmit()"
      label-width="150px">
      <el-form-item label="品牌名" prop="name">
        <el-input v-model="dataForm.name" placeholder="品牌名"></el-input>
      </el-form-item>
      <el-form-item label="品牌LOGO" prop="logo">
        <el-upload action="" :http-request="uploadWithPresignedUrl" :before-upload="beforeUpload"
          :on-remove="handleRemove" :file-list="fileList" :on-success="handleUploadSuccess" list-type="picture"
          :limit="1">
          <el-button size="small" type="primary">点击上传</el-button>
          <div slot="tip" class="el-upload__tip">只能上传jpg/png文件，且不超过5MB</div>
        </el-upload>
      </el-form-item>
      <el-form-item label="品牌介绍" prop="description">
        <el-input v-model="dataForm.description" placeholder="品牌介绍"></el-input>
      </el-form-item>
      <el-form-item label="显示状态" prop="showStatus">
        <el-switch v-model.number="dataForm.showStatus" active-color="#13ce66" inactive-color="#ff4949"
          :active-value="1" :inactive-value="0">
        </el-switch>
      </el-form-item>
      <el-form-item label="检索首字母" prop="firstLetter">
        <el-input v-model="dataForm.firstLetter" placeholder="检索首字母"></el-input>
      </el-form-item>
      <el-form-item label="排序" prop="sort">
        <el-input v-model.number="dataForm.sort" placeholder="排序"></el-input>
      </el-form-item>
    </el-form>
    <span slot="footer" class="dialog-footer">
      <el-button @click="visible = false">取消</el-button>
      <el-button type="primary" @click="dataFormSubmit()">确定</el-button>
    </span>
  </el-dialog>
</template>

<script>
import axios from "axios";

export default {
  data() {
    return {
      fileList: [],
      visible: false,
      cdnAddress: "",
      dataForm: {
        brandId: 0,
        name: '',
        logo: '',
        description: '',
        showStatus: 0,
        firstLetter: '',
        sort: ''
      },
      dataRule: {
        name: [
          { required: true, message: '品牌名不能为空', trigger: 'blur' }
        ],
        logo: [
          { required: true, message: '品牌LOGO不能为空', trigger: 'blur' }
        ],
        description: [
          { required: true, message: '品牌介绍不能为空', trigger: 'blur' }
        ],
        showStatus: [
          { required: true, message: '显示状态不能为空', trigger: 'blur' }
        ],
        firstLetter: [
          { required: true, message: '检索首字母不能为空', trigger: 'blur' },
          {
            validator: (rule, value, callback) => {
              if (!/^[a-zA-Z]$/.test(value)) {
                callback(new Error('检索首字母必须为单个字母，且在A-Z或a-z内'));
              } else {
                callback();
              }
            }, trigger: 'blur'
          }
        ],
        sort: [
          { required: true, message: '排序权重不能为空', trigger: 'blur' },
          {
            validator: (rule, value, callback) => {
              if (!Number.isInteger(value) || value < 0) {
                callback(new Error('排序权重必须为非负整数'));
              } else {
                callback();
              }
            }, trigger: 'blur'
          }
        ]
      }
    }
  },
  methods: {
    init(id) {
      this.dataForm.brandId = id || 0
      this.visible = true
      this.$nextTick(() => {
        this.$refs['dataForm'].resetFields()
        if (this.dataForm.brandId) {
          this.$http({
            url: this.$http.adornUrl(`/product/brand/info/${this.dataForm.brandId}`),
            method: 'get',
            params: this.$http.adornParams()
          }).then(({ data }) => {
            if (data && data.code === 0) {
              this.dataForm.name = data.brand.name
              this.dataForm.logo = data.brand.logo
              this.dataForm.description = data.brand.description
              this.dataForm.showStatus = data.brand.showStatus
              this.dataForm.firstLetter = data.brand.firstLetter
              this.dataForm.sort = data.brand.sort
              if (data.brand.logo) {
                this.fileList = [{ name: data.brand.logo, url: data.brand.logo }]
              }
            }
          })
        }
      })
    },

    // 预签名上传
    async uploadWithPresignedUrl(options) {
      const { file } = options

      try {
        // 1. 获取预签名 URL
        const result = await this.getPresignedUrl(file.name)

        // 2. 上传到预签名 URL
        await axios.put(result.uploadUrl, file, {
          headers: {
            'Content-Type': file.type
          },
          onUploadProgress: (progressEvent) => {
            options.onProgress({
              percent: (progressEvent.loaded / progressEvent.total) * 100
            })
          }
        })

        // 3. 构造返回数据
        const res = {
          key: result.key,
          url: result.cdnAddress + '/' + result.key,
          name: file.name,
          size: file.size
        }

        // 保存 cdnAddress 供后续使用
        this.cdnAddress = result.cdnAddress

        options.onSuccess(res, file)

      } catch (error) {
        options.onError(error)
      }
    },

    // 获取预签名 URL
    async getPresignedUrl(fileName) {
      const { data } = await this.$http({
        url: this.$http.adornUrl('/third-party/oss/policy'),
        method: 'get',
        params: this.$http.adornParams({ fileName })
      })
      // 注意：$http 返回的数据结构可能不同，根据项目的封装调整
      return data
    },

    // 表单提交
    dataFormSubmit() {
      this.$refs['dataForm'].validate((valid) => {
        if (valid) {
          this.$http({
            url: this.$http.adornUrl(`/product/brand/${!this.dataForm.brandId ? 'save' : 'update'}`),
            method: 'post',
            data: this.$http.adornData({
              'brandId': this.dataForm.brandId || undefined,
              'name': this.dataForm.name,
              'logo': this.dataForm.logo,
              'description': this.dataForm.description,
              'showStatus': this.dataForm.showStatus,
              'firstLetter': this.dataForm.firstLetter,
              'sort': this.dataForm.sort
            })
          }).then(({ data }) => {
            if (data && data.code === 0) {
              this.$message({
                message: '操作成功',
                type: 'success',
                duration: 1500,
                onClose: () => {
                  this.visible = false
                  this.$emit('refreshDataList')
                }
              })
            } else {
              this.$message.error(data.msg)
            }
          })
        }
      })
    },

    beforeUpload(file) {
      // 校验文件类型
      const isImage = file.type === 'image/jpeg' || file.type === 'image/png'
      if (!isImage) {
        this.$message.error('只能上传jpg/png文件')
        return false
      }
      // 校验文件大小
      if (file.size > 5 * 1024 * 1024) {
        this.$message.error('文件不能超过5MB')
        return false
      }
      return true
    },

    handleRemove() {
      this.dataForm.logo = ""
      // TODO 如果需要，可以调用后端接口删除 CDN 中的文件
    },

    handleUploadSuccess(res) {
      // 更新 dataForm.logo
      this.dataForm.logo = res.url
    },

    handleDialogClosed() {
      this.fileList = []
      this.cdnAddress = ""
    },
  }
}
</script>