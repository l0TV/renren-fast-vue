import http from '@/utils/httpRequest.js'
export function policy(file) {
    const isLt5M = file.size / 1024 / 1024 < 50; //这里做文件大小限制
    //如果大于50M
    if (!isLt5M) {
        this.$showMessage('上传文件大小不能超过 50MB!');
        return false;
    }
    return new Promise((resolve, reject) => {
        http({
            url: http.adornUrl("/third-party/oss/policy"),
            method: "get",
            params: http.adornParams({})
        }).then(({ data }) => {
            resolve(data);
        })
    });
}