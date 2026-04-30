<template>
  <div class="setting">
    <header-gray back="true" headerTitle="设置"></header-gray>
    <div class="main">
      <div class="setting-section">
        <h3 class="section-title">账号设置</h3>
        <div class="setting-list">
          <div class="setting-item" @click="goToPersonalInfo">
            <span class="item-icon">👤</span>
            <span class="item-text">个人信息</span>
            <span class="item-arrow">›</span>
          </div>
          <div class="setting-item" @click="goToSecurity">
            <span class="item-icon">🔐</span>
            <span class="item-text">账号安全</span>
            <span class="item-arrow">›</span>
          </div>
          <div class="setting-item" @click="goToNotification">
            <span class="item-icon">🔔</span>
            <span class="item-text">消息通知</span>
            <span class="item-arrow">›</span>
          </div>
        </div>
      </div>
      
      <div class="setting-section">
        <h3 class="section-title">隐私与通用</h3>
        <div class="setting-list">
          <div class="setting-item" @click="goToPrivacy">
            <span class="item-icon">🔒</span>
            <span class="item-text">隐私设置</span>
            <span class="item-arrow">›</span>
          </div>
          <div class="setting-item" @click="goToAbout">
            <span class="item-icon">ℹ️</span>
            <span class="item-text">关于我们</span>
            <span class="item-arrow">›</span>
          </div>
          <div class="setting-item" @click="clearCache">
            <span class="item-icon">🗑️</span>
            <span class="item-text">清除缓存</span>
            <span class="item-text cache-size">{{cacheSize}}</span>
          </div>
        </div>
      </div>
      
      <div class="setting-section">
        <div class="setting-list">
          <div class="setting-item logout-btn" @click="logout">
            <span class="item-text logout-text">退出登录</span>
          </div>
        </div>
      </div>
      
      <div class="app-info">
        <p class="app-version">爱蜂 v1.0.0</p>
        <p class="app-copyright">© 2026 爱蜂科技</p>
      </div>
    </div>
  </div>
</template>

<script>
import HeaderGray from '@/components/Header-gray/Header-gray'
export default {
  components: {
    HeaderGray
  },
  data () {
    return {
      cacheSize: '12.5MB'
    }
  },
  methods: {
    goToPersonalInfo () {
      this.$msg('提示', '个人信息页面开发中...')
    },
    goToSecurity () {
      this.$msg('提示', '账号安全页面开发中...')
    },
    goToNotification () {
      this.$msg('提示', '消息通知页面开发中...')
    },
    goToPrivacy () {
      this.$msg('提示', '隐私设置页面开发中...')
    },
    goToAbout () {
      this.$msg('提示', '关于我们页面开发中...')
    },
    clearCache () {
      this.$msg('确认', '确定要清除缓存吗？')
        .then(action => {
          if (action === 'confirm') {
            this.cacheSize = '0MB'
            this.$msg('提示', '缓存已清除')
          }
        })
    },
    logout () {
      this.$msg('确认', '确定要退出登录吗？')
        .then(action => {
          if (action === 'confirm') {
            this.$store.dispatch('userLogout')
              .then(res => {
                this.$msg('提示', res.msg)
                  .then(() => {
                    this.$router.push('/login')
                  })
              })
          }
        })
    }
  }
}
</script>

<style lang="less" scoped>
@import url("../../styles/var.less");

.setting{
  background: linear-gradient(180deg, #f8f9fa 0%, #e9ecef 100%);
  min-height: 100%;
}
.main{
  padding-top: 4.5rem;
  padding-bottom: 2rem;
}
.setting-section{
  margin: 1rem;
  background: #fff;
  border-radius: 0.8rem;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0,0,0,0.05);
}
.section-title{
  font-size: 1.1rem;
  color: #999;
  padding: 0.8rem 1.2rem;
  margin: 0;
  background: linear-gradient(135deg, rgba(102, 126, 234, 0.05) 0%, rgba(118, 75, 162, 0.05) 100%);
  font-weight: 500;
}
.setting-list{
  padding: 0;
}
.setting-item{
  display: flex;
  align-items: center;
  padding: 1.2rem;
  border-bottom: 1px solid #f0f0f0;
  transition: all 0.3s ease;
  
  &:last-child{
    border-bottom: none;
  }
  
  &:active{
    background-color: #f8f9fa;
  }
  
  .item-icon{
    font-size: 1.8rem;
    margin-right: 1rem;
  }
  
  .item-text{
    flex: 1;
    font-size: 1.4rem;
    color: #333;
    font-weight: 500;
  }
  
  .item-arrow{
    font-size: 1.6rem;
    color: #ccc;
    margin-left: 0.5rem;
  }
  
  .cache-size{
    flex: none;
    color: #999;
    font-size: 1.2rem;
    font-weight: 400;
  }
}
.logout-btn{
  justify-content: center;
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
  
  &:active{
    transform: scale(0.98);
  }
  
  .logout-text{
    flex: none;
    color: #fff;
    font-size: 1.5rem;
    font-weight: 600;
    text-align: center;
  }
}
.app-info{
  text-align: center;
  padding: 2rem;
  margin-top: 1rem;
  
  .app-version{
    font-size: 1.3rem;
    color: #667eea;
    font-weight: 600;
    margin-bottom: 0.5rem;
  }
  
  .app-copyright{
    font-size: 1.1rem;
    color: #999;
  }
}
</style>
