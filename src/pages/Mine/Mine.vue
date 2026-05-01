<template>
  <div class="mine">
    <div class="userinfo theme-bg" @click="goToPersonalInfo">
      <div class="user-avatar-container">
        <img class="user-avatar" :src="user.avatar || defaultAvatar" alt="头像">
        <div class="avatar-badge">
          <span class="badge-icon">›</span>
        </div>
      </div>
      <div class="user-info">
        <p class="user-name">{{user.nickname || user.phone || '点击登录'}}</p>
        <p class="user-level">
          <span class="level-badge">V0</span>
          <span class="level-text">普通会员</span>
        </p>
      </div>
    </div>

    <div class="quick-actions">
      <router-link to="/favor" class="quick-item" tag="div">
        <div class="quick-icon">❤️</div>
        <span class="quick-text">商品收藏</span>
      </router-link>
      <div class="quick-item" @click="goToShopFavor">
        <div class="quick-icon">🏪</div>
        <span class="quick-text">店铺收藏</span>
      </div>
      <div class="quick-item" @click="goToHistory">
        <div class="quick-icon">📜</div>
        <span class="quick-text">浏览历史</span>
      </div>
      <div class="quick-item" @click="goToFootprint">
        <div class="quick-icon">👣</div>
        <span class="quick-text">我的足迹</span>
      </div>
    </div>

    <div class="mine-content">
      <div class="mine-order">
        <div class="order-header" @click="goToAllOrders">
          <span class="order-title">我的订单</span>
          <span class="order-all">查看全部 ›</span>
        </div>
        <div class="order-types">
          <div class="order-type" @click="goToOrder('waitPay')">
            <div class="order-icon">💳</div>
            <span class="order-text">待付款</span>
            <span class="order-badge" v-if="orderCount.waitPay > 0">{{orderCount.waitPay}}</span>
          </div>
          <div class="order-type" @click="goToOrder('waitReceive')">
            <div class="order-icon">📦</div>
            <span class="order-text">待收货</span>
            <span class="order-badge" v-if="orderCount.waitReceive > 0">{{orderCount.waitReceive}}</span>
          </div>
          <div class="order-type" @click="goToOrder('waitComment')">
            <div class="order-icon">⭐</div>
            <span class="order-text">待评价</span>
            <span class="order-badge" v-if="orderCount.waitComment > 0">{{orderCount.waitComment}}</span>
          </div>
          <div class="order-type" @click="goToOrder('afterSale')">
            <div class="order-icon">🔄</div>
            <span class="order-text">退款/售后</span>
            <span class="order-badge" v-if="orderCount.afterSale > 0">{{orderCount.afterSale}}</span>
          </div>
        </div>
      </div>

      <div class="function-section">
        <h3 class="section-title">我的功能</h3>
        <div class="function-grid">
          <div class="function-item" @click="goToPointsShop">
            <div class="function-icon">🎁</div>
            <span class="function-text">积分商城</span>
          </div>
          <div class="function-item" @click="goToCoupon">
            <div class="function-icon">🎫</div>
            <span class="function-text">优惠券</span>
          </div>
          <div class="function-item" @click="goToAddress">
            <div class="function-icon">📍</div>
            <span class="function-text">收货地址</span>
          </div>
          <div class="function-item" @click="goToService">
            <div class="function-icon">💬</div>
            <span class="function-text">客服/反馈</span>
          </div>
          <div class="function-item" @click="goToSetting">
            <div class="function-icon">⚙️</div>
            <span class="function-text">设置</span>
          </div>
          <div class="function-item" @click="goToAbout">
            <div class="function-icon">ℹ️</div>
            <span class="function-text">关于我们</span>
          </div>
        </div>
      </div>

      <div class="logout-btn" @click="handleLogout" v-if="user.id">
        退出当前账号
      </div>

      <div class="app-info">
        <p class="app-version">爱蜂 v1.0.0</p>
        <p class="app-copyright">© 2026 爱蜂科技</p>
      </div>
    </div>
  </div>
</template>
<script>
export default {
  data () {
    return {
      defaultAvatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=cute%20cartoon%20user%20avatar%20round%20simple%20icon%20pastel%20colors&image_size=square',
      orderCount: {
        waitPay: 0,
        waitReceive: 0,
        waitComment: 0,
        afterSale: 0
      }
    }
  },
  computed: {
    user () {
      return this.$store.state.user
    }
  },
  methods: {
    goToPersonalInfo () {
      if (this.user.id) {
        this.$router.push('/personal-info')
      } else {
        this.$router.push('/login')
      }
    },
    goToSetting () {
      this.$router.push('/setting')
    },
    goToAddress () {
      this.$router.push('/site')
    },
    goToShopFavor () {
      this.$msg('提示', '店铺收藏功能开发中...')
    },
    goToHistory () {
      this.$msg('提示', '浏览历史功能开发中...')
    },
    goToFootprint () {
      this.$msg('提示', '我的足迹功能开发中...')
    },
    goToAllOrders () {
      if (this.user.id) {
        this.$router.push('/orders')
      } else {
        this.$msg('提示', '未登录，请登录')
          .then(action => {
            this.$router.push('/login')
          })
      }
    },
    goToOrder (type) {
      if (this.user.id) {
        this.$router.push('/orders')
      } else {
        this.$msg('提示', '未登录，请登录')
          .then(action => {
            this.$router.push('/login')
          })
      }
    },
    goToPointsShop () {
      this.$msg('提示', '积分商城功能开发中...')
    },
    goToCoupon () {
      if (this.user.id) {
        this.$router.push('/my-coupons')
      } else {
        this.$msg('提示', '未登录，请登录')
          .then(action => {
            this.$router.push('/login')
          })
      }
    },
    goToService () {
      this.$openServiceDialog()
    },
    goToAbout () {
      this.$msg('提示', '关于我们功能开发中...')
    },
    handleLogout () {
      this.$msg('确认', '确定要退出登录吗？')
        .then(action => {
          if (action === 'confirm') {
            this.$store.commit('LOGIN', {
              selectSite: {},
              nickname: '',
              avatar: '',
              phone: ''
            })
            this.$store.commit('SAVE_CARTS', [])
            this.$store.commit('SAVE_SITES', [])
            this.$store.commit('SAVE_FAVORS', [])
            this.$msg('提示', '已退出登录')
          }
        })
    }
  }
}
</script>
<style lang="less" scoped>
@import url("../../styles/var.less");
@import url("../../styles/mixin.less");

.mine{
  font-size: @font-size-medium;
  background: linear-gradient(180deg, #f8f9fa 0%, #e9ecef 100%);
  min-height: 100%;
}
.userinfo{
  height: 12rem;
  position: relative;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  padding: 0 1.5rem;
  transition: all 0.3s ease;
  
  &:active{
    opacity: 0.9;
  }
}
.user-avatar-container{
  position: relative;
  width: 5.5rem;
  height: 5.5rem;
  margin-right: 1.2rem;
}
.user-avatar{
  width: 100%;
  height: 100%;
  border-radius: 50%;
  border: 3px solid rgba(255,255,255,0.8);
  object-fit: cover;
  box-shadow: 0 4px 15px rgba(0,0,0,0.2);
}
.avatar-badge{
  position: absolute;
  right: -0.3rem;
  bottom: 0;
  width: 1.8rem;
  height: 1.8rem;
  background: #fff;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 2px 8px rgba(0,0,0,0.15);
}
.badge-icon{
  font-size: 1.2rem;
  color: #667eea;
  font-weight: bold;
}
.user-info{
  flex: 1;
}
.user-name{
  font-size: 1.8rem;
  font-weight: 700;
  color: #fff;
  margin-bottom: 0.6rem;
}
.user-level{
  display: flex;
  align-items: center;
}
.level-badge{
  padding: 0.2rem 0.8rem;
  background: rgba(255,255,255,0.25);
  border-radius: 1rem;
  font-size: 1.1rem;
  color: #fff;
  font-weight: 600;
  margin-right: 0.6rem;
}
.level-text{
  font-size: 1.1rem;
  color: rgba(255,255,255,0.8);
}
.quick-actions{
  display: flex;
  background: #fff;
  margin: -1rem 1rem 1rem;
  border-radius: 0.8rem;
  padding: 1rem 0;
  box-shadow: 0 4px 15px rgba(0,0,0,0.08);
  position: relative;
  z-index: 1;
}
.quick-item{
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  transition: all 0.3s ease;
  
  &:active{
    transform: scale(0.95);
  }
}
.quick-icon{
  font-size: 2rem;
  margin-bottom: 0.4rem;
}
.quick-text{
  font-size: 1.1rem;
  color: #333;
  font-weight: 500;
}
.mine-content{
  padding-bottom: 2rem;
}
.mine-order{
  background-color: #fff;
  font-size: @font-size-medium;
  margin: 0.8rem 1rem;
  border-radius: 0.8rem;
  box-shadow: 0 2px 8px rgba(0,0,0,0.05);
  overflow: hidden;
}
.order-header{
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.2rem 1.5rem;
  border-bottom: 1px solid #f0f0f0;
  transition: all 0.3s ease;
  
  &:active{
    background-color: #f8f9fa;
  }
}
.order-title{
  font-size: 1.5rem;
  font-weight: 600;
  color: #333;
}
.order-all{
  font-size: 1.2rem;
  color: #667eea;
}
.order-types{
  display: flex;
  padding: 1rem 0;
}
.order-type{
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  position: relative;
  transition: all 0.3s ease;
  
  &:active{
    transform: scale(0.95);
  }
}
.order-icon{
  font-size: 2.2rem;
  margin-bottom: 0.5rem;
}
.order-text{
  font-size: 1.1rem;
  color: #333;
}
.order-badge{
  position: absolute;
  top: -0.3rem;
  right: 15%;
  min-width: 1.4rem;
  height: 1.4rem;
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
  border-radius: 0.7rem;
  color: #fff;
  font-size: 1rem;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 0.3rem;
}
.function-section{
  margin: 0.8rem 1rem;
}
.section-title{
  font-size: 1.4rem;
  font-weight: 600;
  color: #333;
  margin-bottom: 0.8rem;
  padding-left: 0.3rem;
}
.function-grid{
  display: flex;
  flex-wrap: wrap;
  background: #fff;
  border-radius: 0.8rem;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0,0,0,0.05);
}
.function-item{
  width: 33.33%;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 1.5rem 0;
  border-right: 1px solid #f0f0f0;
  border-bottom: 1px solid #f0f0f0;
  box-sizing: border-box;
  transition: all 0.3s ease;
  
  &:nth-child(3n){
    border-right: none;
  }
  
  &:nth-child(n+4){
    border-bottom: none;
  }
  
  &:active{
    background-color: #f8f9fa;
    transform: scale(0.98);
  }
}
.function-icon{
  font-size: 2.5rem;
  margin-bottom: 0.6rem;
}
.function-text{
  font-size: 1.2rem;
  color: #333;
  font-weight: 500;
}
.logout-btn{
  margin: 1.5rem 1rem;
  height: 4.2rem;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #fff;
  border-radius: 0.8rem;
  font-size: 1.5rem;
  font-weight: 600;
  color: #f5576c;
  box-shadow: 0 2px 8px rgba(0,0,0,0.05);
  transition: all 0.3s ease;
  
  &:active{
    transform: scale(0.98);
    background: #fff5f5;
  }
}
.app-info{
  text-align: center;
  padding: 2rem;
  margin-top: 1rem;
}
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
</style>
