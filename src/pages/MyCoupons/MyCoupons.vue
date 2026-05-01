<template>
  <div class="my-coupons">
    <HeaderGray headerTitle="我的优惠券" back="true"/>
    <div class="main">
      <!-- 选项卡 -->
      <div class="tab-bar">
        <div 
          class="tab-item" 
          :class="{'active': activeTab === 'available'}" 
          @click="activeTab = 'available'"
        >
          可使用
          <span class="tab-badge" v-if="availableCoupons.length > 0">{{availableCoupons.length}}</span>
        </div>
        <div 
          class="tab-item" 
          :class="{'active': activeTab === 'used'}" 
          @click="activeTab = 'used'"
        >
          已使用
          <span class="tab-badge" v-if="usedCoupons.length > 0">{{usedCoupons.length}}</span>
        </div>
        <div 
          class="tab-item" 
          :class="{'active': activeTab === 'expired'}" 
          @click="activeTab = 'expired'"
        >
          已过期
        </div>
      </div>
      
      <!-- 优惠券列表 -->
      <div class="coupon-list">
        <div 
          class="coupon-item" 
          :class="{'disabled': activeTab !== 'available'}"
          v-for="coupon in currentCoupons" 
          :key="coupon.id"
          @click="selectCoupon(coupon)"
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
            <div class="coupon-valid">领取时间：{{formatDate(coupon.receiveTime)}}</div>
          </div>
          <div class="coupon-right">
            <div class="coupon-status" v-if="activeTab === 'available'">
              去使用
            </div>
            <div class="coupon-status used" v-else-if="activeTab === 'used'">
              已使用
            </div>
            <div class="coupon-status expired" v-else>
              已过期
            </div>
          </div>
        </div>
      </div>
      
      <!-- 空状态 -->
      <div class="empty-hint" v-if="currentCoupons.length === 0">
        <div class="empty-icon">🎫</div>
        <p v-if="activeTab === 'available'">暂无可用优惠券</p>
        <p v-else-if="activeTab === 'used'">暂无已使用优惠券</p>
        <p v-else>暂无已过期优惠券</p>
        <p class="empty-tip" v-if="activeTab === 'available'">去领券中心领取更多优惠吧~</p>
        <div class="go-coupon-btn" v-if="activeTab === 'available'" @click="goToCouponCenter">
          去领券
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import HeaderGray from '@/components/Header-gray/Header-gray'
export default {
  name: 'MyCoupons',
  components: {
    HeaderGray
  },
  data () {
    return {
      activeTab: 'available'
    }
  },
  computed: {
    coupons () {
      return this.$store.state.coupons
    },
    availableCoupons () {
      return this.coupons.filter(c => !c.used)
    },
    usedCoupons () {
      return this.coupons.filter(c => c.used)
    },
    expiredCoupons () {
      return []
    },
    currentCoupons () {
      if (this.activeTab === 'available') {
        return this.availableCoupons
      } else if (this.activeTab === 'used') {
        return this.usedCoupons
      } else {
        return this.expiredCoupons
      }
    }
  },
  methods: {
    formatDate (dateStr) {
      const date = new Date(dateStr)
      const year = date.getFullYear()
      const month = (date.getMonth() + 1).toString().padStart(2, '0')
      const day = date.getDate().toString().padStart(2, '0')
      return `${year}-${month}-${day}`
    },
    selectCoupon (coupon) {
      if (this.activeTab === 'available') {
        this.$router.push('/cart')
      }
    },
    goToCouponCenter () {
      this.$router.push('/coupon-center')
    }
  }
}
</script>

<style lang="less" scoped>
@import url("../../styles/var.less");
@import url("../../styles/mixin.less");

.my-coupons{
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 5rem;
  background: linear-gradient(180deg, #f8f9fa 0%, #e9ecef 100%);
}

.main{
  padding-bottom: 6rem;
}

.tab-bar{
  display: flex;
  background: #fff;
  padding: 0 1rem;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.tab-item{
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1.2rem 0;
  font-size: 1.3rem;
  color: #666;
  font-weight: 500;
  position: relative;
  transition: all 0.3s ease;
  
  &.active{
    color: #667eea;
    
    &:after{
      content: '';
      position: absolute;
      bottom: 0;
      left: 50%;
      transform: translateX(-50%);
      width: 3rem;
      height: 0.3rem;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      border-radius: 0.15rem;
    }
  }
}

.tab-badge{
  margin-left: 0.4rem;
  padding: 0.1rem 0.5rem;
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
  color: #fff;
  font-size: 1rem;
  border-radius: 0.8rem;
}

.coupon-list{
  padding: 1rem;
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
  transition: all 0.3s ease;
  
  &.disabled{
    opacity: 0.7;
  }
  
  &:active{
    transform: scale(0.98);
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
  width: 6rem;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 0.5rem;
}

.coupon-status{
  width: 100%;
  height: 2.6rem;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 1.3rem;
  color: #fff;
  font-size: 1.1rem;
  font-weight: 600;
  
  &.used{
    background: #e0e0e0;
    color: #999;
  }
  
  &.expired{
    background: #f0f0f0;
    color: #bbb;
  }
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

.go-coupon-btn{
  display: inline-flex;
  align-items: center;
  justify-content: center;
  margin-top: 1.5rem;
  padding: 0.8rem 2.5rem;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 2rem;
  color: #fff;
  font-size: 1.4rem;
  font-weight: 600;
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
  transition: all 0.3s ease;
  
  &:active{
    transform: scale(0.95);
    box-shadow: 0 2px 6px rgba(102, 126, 234, 0.3);
  }
}
</style>
