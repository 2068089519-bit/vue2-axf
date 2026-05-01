<template>
  <div class="coupon-center">
    <HeaderGray headerTitle="领券中心" back="true"/>
    <div class="main">
      <div class="coupon-list">
        <div 
          class="coupon-item" 
          :class="{'received': isReceived(coupon)}"
          v-for="coupon in availableCoupons" 
          :key="coupon.id"
        >
          <div class="coupon-left">
            <div class="coupon-value">
              <span class="currency" v-if="coupon.type === 'fixed'">¥</span>
              <span class="value">{{coupon.type === 'fixed' ? coupon.discount : (coupon.discount * 10)}}</span>
              <span class="unit" v-if="coupon.type === 'percent'">折</span>
            </div>
            <div class="coupon-condition">
              满{{coupon.minAmount}}可用
            </div>
          </div>
          <div class="coupon-middle">
            <div class="coupon-name">{{coupon.name}}</div>
            <div class="coupon-desc">{{coupon.description}}</div>
            <div class="coupon-valid">有效期：{{coupon.validDays}}天</div>
          </div>
          <div class="coupon-right">
            <div class="receive-btn" @click="receiveCoupon(coupon)" v-if="!isReceived(coupon)">
              立即领取
            </div>
            <div class="received-btn" v-else>
              已领取
            </div>
          </div>
        </div>
      </div>
      
      <div class="empty-hint" v-if="availableCoupons.length === 0">
        <div class="empty-icon">🎫</div>
        <p>暂无优惠券可领取</p>
        <p class="empty-tip">敬请期待更多优惠活动~</p>
      </div>
    </div>
  </div>
</template>

<script>
import HeaderGray from '@/components/Header-gray/Header-gray'
export default {
  name: 'CouponCenter',
  components: {
    HeaderGray
  },
  computed: {
    availableCoupons () {
      return this.$store.state.availableCoupons
    },
    coupons () {
      return this.$store.state.coupons
    }
  },
  methods: {
    isReceived (coupon) {
      return this.coupons.some(c => c.id === coupon.id)
    },
    receiveCoupon (coupon) {
      if (!this.$store.state.user.id) {
        this.$msg('提示', '未登录，请登录')
          .then(action => {
            this.$router.push('/login')
          })
        return
      }
      
      this.$store.dispatch('receiveCoupon', coupon)
        .then(res => {
          this.$msg('提示', res.msg)
        })
    }
  }
}
</script>

<style lang="less" scoped>
@import url("../../styles/var.less");
@import url("../../styles/mixin.less");

.coupon-center{
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 5rem;
  background: linear-gradient(180deg, #f8f9fa 0%, #e9ecef 100%);
}

.main{
  padding: 1rem;
  padding-bottom: 6rem;
}

.coupon-list{
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.coupon-item{
  display: flex;
  background: #fff;
  border-radius: 1rem;
  overflow: hidden;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.08);
  position: relative;
  
  &.received{
    opacity: 0.7;
    
    .coupon-value{
      color: #999;
    }
    
    .receive-btn{
      background: #ccc !important;
    }
  }
}

.coupon-left{
  width: 8rem;
  padding: 1rem 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  position: relative;
  
  &:before{
    content: '';
    position: absolute;
    right: -0.5rem;
    top: -0.5rem;
    width: 1rem;
    height: 1rem;
    background: linear-gradient(180deg, #f8f9fa 0%, #e9ecef 100%);
    border-radius: 50%;
  }
  
  &:after{
    content: '';
    position: absolute;
    right: -0.5rem;
    bottom: -0.5rem;
    width: 1rem;
    height: 1rem;
    background: linear-gradient(180deg, #f8f9fa 0%, #e9ecef 100%);
    border-radius: 50%;
  }
}

.coupon-value{
  display: flex;
  align-items: baseline;
  color: #fff;
  font-weight: bold;
}

.currency{
  font-size: 1.2rem;
  margin-right: 0.1rem;
}

.value{
  font-size: 2.8rem;
  line-height: 1;
}

.unit{
  font-size: 1.4rem;
  margin-left: 0.2rem;
}

.coupon-condition{
  font-size: 1rem;
  color: rgba(255, 255, 255, 0.8);
  margin-top: 0.3rem;
}

.coupon-middle{
  flex: 1;
  padding: 1rem;
  display: flex;
  flex-direction: column;
  justify-content: center;
  border-right: 1px dashed #e0e0e0;
}

.coupon-name{
  font-size: 1.4rem;
  font-weight: 600;
  color: #333;
  margin-bottom: 0.4rem;
}

.coupon-desc{
  font-size: 1.1rem;
  color: #666;
  margin-bottom: 0.3rem;
}

.coupon-valid{
  font-size: 1rem;
  color: #999;
}

.coupon-right{
  width: 7rem;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 0.8rem;
}

.receive-btn{
  width: 100%;
  height: 3rem;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 1.5rem;
  color: #fff;
  font-size: 1.2rem;
  font-weight: 600;
  transition: all 0.3s ease;
  box-shadow: 0 2px 8px rgba(102, 126, 234, 0.4);
  
  &:active{
    transform: scale(0.95);
    box-shadow: 0 1px 4px rgba(102, 126, 234, 0.3);
  }
}

.received-btn{
  width: 100%;
  height: 3rem;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #e0e0e0;
  border-radius: 1.5rem;
  color: #999;
  font-size: 1.2rem;
  font-weight: 600;
}

.empty-hint{
  padding: 6rem 2rem;
  text-align: center;
}

.empty-icon{
  font-size: 5rem;
  margin-bottom: 1.5rem;
  opacity: 0.5;
}

.empty-hint p{
  color: #999;
  font-size: 1.4rem;
  margin-bottom: 0.5rem;
}

.empty-tip{
  font-size: 1.2rem !important;
  color: #bbb !important;
}
</style>
