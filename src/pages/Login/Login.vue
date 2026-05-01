<template>
  <div class="login">
    <HeaderGray headerTitle="账号" back="true" />
    <div class="main">
      <div class="login-container">
        <div class="tab-switch">
          <div 
            class="tab-item" 
            :class="{active: isLogin}" 
            @click="switchTab(true)"
          >
            登录
          </div>
          <div 
            class="tab-item" 
            :class="{active: !isLogin}" 
            @click="switchTab(false)"
          >
            注册
          </div>
        </div>

        <div class="form-container">
          <div class="pic theme-bg" :class="{'pic-hide': picHide}">
            <p class="pic-word" v-if="isLogin">欢迎回来，请输入您的手机号码登录</p>
            <p class="pic-word" v-else>加入爱蜂，享受便捷购物体验</p>
          </div>

          <div class="inputs">
            <div class="input-group spline-bottom" v-if="!isLogin">
              <span class="input-icon">👤</span>
              <input 
                class="input-field" 
                v-model="nickname" 
                type="text" 
                placeholder="请输入昵称" 
                @focus="picHidefocus" 
                @blur="picHideBlue"
              >
            </div>

            <div class="input-group spline-bottom">
              <span class="input-icon">📱</span>
              <input 
                class="input-field" 
                v-model="phone" 
                type="tel" 
                placeholder="请输入手机号码" 
                @focus="picHidefocus" 
                @blur="picHideBlue"
              >
            </div>

            <div class="input-group spline-bottom">
              <span class="input-icon">🔒</span>
              <input 
                class="input-field" 
                v-model="password" 
                :type="showPassword ? 'text' : 'password'" 
                placeholder="请输入密码" 
                @focus="picHidefocus" 
                @blur="picHideBlue"
              >
              <span class="password-toggle" @click="showPassword = !showPassword">
                {{showPassword ? '🙈' : '👁️'}}
              </span>
            </div>

            <div class="input-group" v-if="!isLogin">
              <span class="input-icon">🔐</span>
              <input 
                class="input-field" 
                v-model="confirmPassword" 
                :type="showConfirmPassword ? 'text' : 'password'" 
                placeholder="请确认密码" 
                @focus="picHidefocus" 
                @blur="picHideBlue"
              >
              <span class="password-toggle" @click="showConfirmPassword = !showConfirmPassword">
                {{showConfirmPassword ? '🙈' : '👁️'}}
              </span>
            </div>
          </div>

          <div class="theme-bg login-submit" @click="handleSubmit">
            {{isLogin ? '登录' : '注册'}}
          </div>

          <div class="agreement" v-if="!isLogin">
            <span class="checkbox" :class="{checked: agreed}" @click="agreed = !agreed">
              {{agreed ? '✓' : ''}}
            </span>
            <span class="agreement-text">
              我已阅读并同意
              <span class="link">《用户协议》</span>
              和
              <span class="link">《隐私政策》</span>
            </span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
<script>
import HeaderGray from '@/components/Header-gray/Header-gray'
export default {
  data () {
    return {
      picHide: false,
      isLogin: true,
      phone: '',
      password: '',
      confirmPassword: '',
      nickname: '',
      showPassword: false,
      showConfirmPassword: false,
      agreed: false
    }
  },
  components: {
    HeaderGray
  },
  methods: {
    switchTab (isLogin) {
      this.isLogin = isLogin
      this.phone = ''
      this.password = ''
      this.confirmPassword = ''
      this.nickname = ''
    },
    picHidefocus () {
      this.picHide = true
    },
    picHideBlue () {
      setTimeout(() => {
        this.picHide = false
      }, 1000)
    },
    validatePhone () {
      let reg = /^1[34578]\d{9}$/g
      return reg.test(this.phone)
    },
    validatePassword () {
      return this.password.length >= 6
    },
    handleSubmit () {
      if (!this.phone) {
        this.$msg('提示', '请输入手机号码')
        return
      }
      if (!this.validatePhone()) {
        this.$msg('提示', '手机号格式不正确')
        return
      }
      if (!this.password) {
        this.$msg('提示', '请输入密码')
        return
      }
      if (!this.validatePassword()) {
        this.$msg('提示', '密码长度至少6位')
        return
      }
      
      if (this.isLogin) {
        this.login()
      } else {
        if (!this.nickname) {
          this.$msg('提示', '请输入昵称')
          return
        }
        if (this.password !== this.confirmPassword) {
          this.$msg('提示', '两次密码输入不一致')
          return
        }
        if (!this.agreed) {
          this.$msg('提示', '请先同意用户协议和隐私政策')
          return
        }
        this.register()
      }
    },
    login () {
      let userObj = {
        phone: this.phone,
        password: this.password
      }
      let that = this
      async function submitData () {
        let res = await that.$store.dispatch('submit', userObj)
        let action = await that.$msg('提示', res.msg)
        that.$router.push('/')
      }
      submitData()
    },
    register () {
      let userObj = {
        phone: this.phone,
        password: this.password,
        nickname: this.nickname,
        avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=cute%20cartoon%20avatar%20round%20icon%20simple%20design&image_size=square',
        selectSite: {}
      }
      let that = this
      this.$http.get('http://localhost:3000/users?phone=' + userObj.phone)
        .then(res => {
          if (res.data.length > 0) {
            that.$msg('提示', '该手机号已被注册，请直接登录')
              .then(() => {
                that.isLogin = true
              })
          } else {
            that.$http.post('http://localhost:3000/users', userObj)
              .then(res => {
                if (res.data.id > 0) {
                  that.$store.commit('LOGIN', res.data)
                  that.$msg('提示', '注册成功')
                    .then(() => {
                      that.$router.push('/')
                    })
                } else {
                  that.$msg('提示', '注册失败')
                }
              })
          }
        })
    }
  }
}
</script>
<style lang="less" scoped>
@import url("../../styles/var.less");
@import url("../../styles/mixin.less");

.main{
  bottom: 0;
  background: linear-gradient(180deg, #f8f9fa 0%, #e9ecef 100%);
}
.login-container{
  padding: 1rem;
}
.tab-switch{
  display: flex;
  background: #fff;
  border-radius: 0.8rem;
  padding: 0.3rem;
  margin-bottom: 1rem;
  box-shadow: 0 2px 8px rgba(0,0,0,0.05);
}
.tab-item{
  flex: 1;
  text-align: center;
  padding: 0.8rem;
  border-radius: 0.6rem;
  font-size: 1.4rem;
  font-weight: 500;
  color: #666;
  transition: all 0.3s ease;
  
  &.active{
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: #fff;
    box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
  }
}
.form-container{
  background: #fff;
  border-radius: 0.8rem;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0,0,0,0.05);
}
.pic{
  height: 8rem;
  background-image: url("./images/pic.png");
  background-repeat: no-repeat;
  background-position: 1rem bottom;
  -webkit-background-size: auto 70%;
  background-size: auto 70%;
  position: relative;
  overflow: hidden;
  -webkit-transition: height .4s;
  -o-transition: height .4s;
  transition: height .4s;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}
.pic-word{
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  width: 65%;
  right: 1rem;
  font-size: 1.3rem;
  line-height: 1.8rem;
  color: #fff;
  font-weight: 500;
}
.inputs{
  background-color: #fff;
  padding: 0 1rem;
}
.input-group{
  display: flex;
  align-items: center;
  padding: 1rem 0;
}
.input-icon{
  font-size: 1.6rem;
  margin-right: 1rem;
  width: 2rem;
  text-align: center;
}
.input-field{
  flex: 1;
  font-size: 1.4rem;
  outline: none;
  border: 0;
  background: transparent;
  color: #333;
}
.password-toggle{
  font-size: 1.4rem;
  padding: 0.5rem;
  cursor: pointer;
}
.login-submit{
  margin: 2rem 1.5rem;
  height: 4.4rem;
  line-height: 4.4rem;
  text-align: center;
  font-size: 1.6rem;
  border-radius: 2.2rem;
  font-weight: 600;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
  transition: all 0.3s ease;
  
  &:active{
    transform: scale(0.98);
    box-shadow: 0 2px 8px rgba(102, 126, 234, 0.3);
  }
}
.pic-hide{
  height: 0px !important;
}
.agreement{
  display: flex;
  align-items: flex-start;
  padding: 0 1.5rem 2rem;
}
.checkbox{
  width: 1.6rem;
  height: 1.6rem;
  border: 2px solid #ddd;
  border-radius: 0.3rem;
  margin-right: 0.8rem;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.2rem;
  color: #fff;
  transition: all 0.3s ease;
  flex-shrink: 0;
  
  &.checked{
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    border-color: #667eea;
  }
}
.agreement-text{
  font-size: 1.1rem;
  color: #666;
  line-height: 1.6rem;
}
.link{
  color: #667eea;
}
</style>
