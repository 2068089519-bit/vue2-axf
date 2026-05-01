<template>
  <div class="edit-site">
    <HeaderGray headerTitle="修改地址" back="true"></HeaderGray>
    <span class="extend-click header-icon save" @click="saveSite">保存</span>
    <div class="main">
      <div class="edit-form whitebg">
        <div class="form-section">
          <div class="form-item">
            <label class="form-label">
              <span class="required">*</span>联系人
            </label>
            <div class="form-value">
              <input type="text" class="form-input" placeholder="请输入收货人姓名" v-model="linkman">
            </div>
          </div>
          
          <div class="form-item">
            <label class="form-label">
              <span class="required">*</span>性别
            </label>
            <div class="form-value">
              <div class="gender-selector">
                <span 
                  class="gender-option" 
                  :class="{active: sex===0}" 
                  @click="sex=0"
                >
                  <span class="gender-icon">👨</span>
                  先生
                </span>
                <span 
                  class="gender-option" 
                  :class="{active: sex===1}" 
                  @click="sex=1"
                >
                  <span class="gender-icon">👩</span>
                  女士
                </span>
              </div>
            </div>
          </div>
          
          <div class="form-item">
            <label class="form-label">
              <span class="required">*</span>手机号码
            </label>
            <div class="form-value">
              <input type="tel" class="form-input" placeholder="请输入联系电话" v-model="phone" maxlength="11">
            </div>
          </div>
          
          <div class="form-item">
            <label class="form-label">
              <span class="required">*</span>所在城市
            </label>
            <div class="form-value">
              <div class="city-select-wrapper">
                <select class="city-select" v-model="city" @change="bindChange">
                  <option value="">请选择城市</option>
                  <option v-for="(item,index) in citys" :key="index" :value="item.city">{{item.city}}</option>
                </select>
                <span class="select-arrow">▼</span>
              </div>
            </div>
          </div>
          
          <div class="form-item">
            <label class="form-label">
              <span class="required">*</span>所在地区
            </label>
            <div class="form-value">
              <div class="site-input-wrapper">
                <input 
                  type="text" 
                  class="form-input site-input" 
                  placeholder="点击右侧图标选择地址或手动输入" 
                  v-model="inputSite"
                  @input="handleSiteInput"
                >
                <span class="site-icon" @click="selectSite">
                  📍
                </span>
              </div>
              <p class="form-tip">您可以点击右侧图标选择地图位置，也可以手动输入地址</p>
            </div>
          </div>
          
          <div class="form-item">
            <label class="form-label">
              <span class="required">*</span>详细地址
            </label>
            <div class="form-value">
              <textarea 
                class="form-textarea" 
                placeholder="请输入楼号、门牌号等详细信息（如：1号楼101室）" 
                v-model="detailSite"
                rows="2"
              ></textarea>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
<script>
import api from '@/api'
import HeaderGray from '@/components/Header-gray/Header-gray'
// 用于判断上一个是不是选择地址页
let selectSiteBol = false
export default {
  components: {
    HeaderGray
  },
  beforeRouteEnter (to, from, next) {
    // 在渲染该组件的对应路由被 confirm 前调用
    // 不！能！获取组件实例 `this`
    // 因为当守卫执行前，组件实例还没被创建
    if (from.path === '/select-site') {
      selectSiteBol = true
    } else {
      selectSiteBol = false
    }
    next()
  },
  // 因为城市列表都是一样的，所以只需要提取一次,所以使用created
  created () {
    if (!(this.user.id > 0)) {
      this.$msg('提示', '未登录，请登录')
        .then(action => {
          this.$router.push('/login')
        })
    }
    // 读取城市列表
    this.$http.get(api.host + '/citys')
      .then(res => {
        this.citys = res.data
        // 获取传过来的id,并通过id填充内容
        let siteId = this.$route.params.id
        let sites = this.sites
        for (let i = 0; i < sites.length; i++) {
          if (sites[i].id === Number(siteId)) {
            this.$store.commit('CHANGE_SELECTED_CITY', this.city)
            break
          }
        }
      })
  },
  // 组件激活的
  activated () {
    let sites = this.sites
    let siteId = this.$route.params.id
    for (let i = 0; i < sites.length; i++) {
      if (sites[i].id === Number(siteId)) {
        this.linkman = sites[i].linkman
        this.sex = sites[i].sex
        this.phone = sites[i].phone
        this.detailSite = sites[i].detailSite
        this.$store.commit('CHANGE_SELECTED_CITY', sites[i].city)
        this.city = sites[i].city
        if (!selectSiteBol) {
          this.$store.commit('SAVE_SELECTED_SITEOBJ', {
            name: sites[i].site,
            location: {
              lng: sites[i].x,
              lat: sites[i].y
            }
          })
          this.inputSite = sites[i].site
        }
      }
    }
  },
  data () {
    return {
      linkman: '',
      sex: '',
      phone: '',
      city: '',
      citys: [],
      detailSite: '',
      inputSite: '',
      isManualInput: false
    }
  },
  methods: {
    handleSiteInput (e) {
      this.isManualInput = true
      this.$store.commit('SAVE_SELECTED_SITE', e.target.value)
    },
    saveSite () {
      if (this.user.id) {
        if (this.linkman !== '' && this.detailSite !== '' && this.sex !== '' && this.selectedCity !== '' && this.selectedSite !== '') {
          let siteObj = {
            linkman: this.linkman,
            sex: this.sex,
            phone: this.phone,
            city: this.selectedCity,
            site: this.selectedSite,
            detailSite: this.detailSite,
            userId: this.user.id,
            x: this.selectedX,
            y: this.selectedY,
            id: this.$route.params.id
          }
          this.$store.dispatch('updataSite', siteObj)
            .then(res => {
              return this.$msg('提示', res.msg)
            })
            .then(action => {
              this.$router.push('/site')
            })
        } else {
          this.$msg('提示', '请完善所有必填信息')
        }
      } else {
        this.$msg('提示', '未登录，请登录')
          .then(action => {
            this.$router.push('/login')
          })
      }
    },
    selectSite () {
      if (this.selectedCity !== '') {
        this.$router.push('/select-site')
      } else {
        this.$msg('提示', '请先选择城市')
      }
    },
    bindChange () {
      this.$store.commit('CHANGE_SELECTED_CITY', event.target.value)
      this.$store.commit('SAVE_SELECTED_SITE', '')
      this.inputSite = ''
    }
  },
  computed: {
    selectedCity () {
      return this.$store.state.selectedCity
    },
    selectedSite () {
      return this.$store.state.selectedSite
    },
    user () {
      return this.$store.state.user
    },
    selectedX () {
      return this.$store.state.selectedX
    },
    selectedY () {
      return this.$store.state.selectedY
    },
    sites () {
      return this.$store.state.sites
    }
  },
  // 组件停用时触发
  deactivated () {
    this.linkman = ''
    this.phone = ''
    this.detailSite = ''
    this.sex = ''
  }
}
</script>
<style lang="less" scoped>
@import url("../../styles/var.less");
@import url("../../styles/mixin.less");

.main{
  bottom: 0;
  font-size: @font-size-medium;
  background: #f5f5f5;
  padding-bottom: 2rem;
}

.save{
  position: absolute;
  top: 0;
  right: 1rem;
  text-align: center;
  width: 6rem;
  height: 4.4rem;
  line-height: 4.4rem;
  font-size: @font-size-medium;
  z-index: 10;
  color: #fff;
  font-weight: 600;
}

.edit-form {
  background: #fff;
  margin: 1rem;
  border-radius: 1rem;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
  overflow: hidden;
}

.form-section {
  padding: 0;
}

.form-item {
  display: flex;
  align-items: flex-start;
  padding: 1.2rem 1.5rem;
  border-bottom: 1px solid #f0f0f0;
  
  &:last-child {
    border-bottom: none;
  }
}

.form-label {
  width: 7rem;
  flex-shrink: 0;
  line-height: 2.4rem;
  font-weight: 500;
  color: #333;
  display: flex;
  align-items: center;
}

.required {
  color: #f5576c;
  margin-right: 0.2rem;
}

.form-value {
  flex: 1;
  min-width: 0;
}

.form-input {
  width: 100%;
  height: 2.4rem;
  line-height: 2.4rem;
  border: none;
  outline: none;
  font-size: @font-size-medium;
  color: #333;
  background: transparent;
  
  &::placeholder {
    color: #bbb;
  }
}

.form-textarea {
  width: 100%;
  min-height: 3.6rem;
  line-height: 1.8;
  border: none;
  outline: none;
  font-size: @font-size-medium;
  color: #333;
  background: transparent;
  resize: none;
  
  &::placeholder {
    color: #bbb;
  }
}

.gender-selector {
  display: flex;
  gap: 1.5rem;
}

.gender-option {
  display: flex;
  align-items: center;
  padding: 0.4rem 1.2rem;
  border: 1px solid #ddd;
  border-radius: 2rem;
  font-size: @font-size-medium;
  color: #666;
  transition: all 0.3s ease;
  cursor: pointer;
  
  &.active {
    border-color: #667eea;
    background: linear-gradient(135deg, rgba(102, 126, 234, 0.1) 0%, rgba(118, 75, 162, 0.1) 100%);
    color: #667eea;
  }
  
  &:active {
    transform: scale(0.98);
  }
}

.gender-icon {
  margin-right: 0.4rem;
  font-size: 1.4rem;
}

.city-select-wrapper {
  position: relative;
  display: flex;
  align-items: center;
}

.city-select {
  width: 100%;
  height: 2.4rem;
  line-height: 2.4rem;
  border: none;
  outline: none;
  font-size: @font-size-medium;
  color: #333;
  background: transparent;
  appearance: none;
  -webkit-appearance: none;
  padding-right: 2rem;
}

.select-arrow {
  position: absolute;
  right: 0;
  top: 50%;
  transform: translateY(-50%);
  font-size: 0.8rem;
  color: #999;
  pointer-events: none;
}

.site-input-wrapper {
  display: flex;
  align-items: center;
  background: #fafafa;
  border-radius: 0.5rem;
  padding: 0 0.8rem;
  border: 1px solid #eee;
  transition: border-color 0.3s ease;
  
  &:focus-within {
    border-color: #667eea;
    background: #fff;
  }
}

.site-input {
  background: transparent;
  padding: 0.6rem 0;
}

.site-icon {
  font-size: 1.6rem;
  padding: 0.4rem;
  cursor: pointer;
  transition: transform 0.2s ease;
  
  &:active {
    transform: scale(0.9);
  }
}

.form-tip {
  font-size: 1rem;
  color: #999;
  margin-top: 0.5rem;
}
</style>


