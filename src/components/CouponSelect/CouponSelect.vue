<template>
  <div class="coupon-select-dialog" v-show="visible" @click.self="close">
    <div class="dialog-container" :class="{ 'slide-up': visible }">
      <div class="dialog-header">
        <span class="header-title">选择优惠券</span>
        <span class="header-close" @click="close">×</span>
      </div>
      
      <div class="dialog-content">
        <!-- 不使用优惠券选项 -->
        <div 
          class="coupon-option no-coupon" 
          :class="{'selected': !selectedCoupon}"
          @click="selectNone"
        >
          <div class="coupon-option-left">
            <div class="no-coupon-icon">🎫</div>
          </div>
          <div class="coupon-option-middle">
            <div class="coupon-name">不使用优惠券</div>
            <div class="coupon-desc">选择此选项将不使用任何优惠券</div>
          </div>
          <div class="coupon-option-right">
            <div class="radio-circle" :class="{'checked': !selectedCoupon}">
              <span class="radio-check" v-if="!selectedCoupon">✓</span>
            </div>
          </div>
        </div>
        
        <!-- 可用优惠券列表 -->
        <div class="section-title" v-if="availableCoupons.length > 0">
          可用优惠券 ({{availableCoupons.length}}张)
        </div>
        
        <div 
          class="coupon-option" 
          :class="{'selected': selectedCoupon && selectedCoupon.id === coupon.id, 'disabled': !isUsable(coupon)}"
          v-for="coupon in allCoupons" 
          :key="coupon.id"
          @click="selectCoupon(coupon)"
        >
          <div class="coupon-option-left" :class="{'disabled': !isUsable(coupon)}">
            <div class="coupon-value">
              <span class="currency" v-if="coupon.type === 'fixed'">¥</span>
              <span class="value">{{coupon.type === 'fixed' ? coupon.discount : (coupon.discount * 10)}}</span>
              <span class="unit" v-if="coupon.type === 'percent'">折</span>
            </div>
            <div class="coupon-condition">
              满{{coupon.minAmount}}可用
            </div>
          </div>
          <div class="coupon-option-middle">
            <div class="coupon-name">{{coupon.name}}</div>
            <div class="coupon-desc">{{coupon.description}}</div>
            <div class="coupon-valid" v-if="coupon.receiveTime">
              领取时间：{{formatDate(coupon.receiveTime)}}
            </div>
            <div class="coupon-notice" v-if="!isUsable(coupon)">
              当前金额不满足使用条件
            </div>
          </div>
          <div class="coupon-option-right">
            <div class="radio-circle" :class="{'checked': selectedCoupon && selectedCoupon.id === coupon.id, 'disabled': !isUsable(coupon)}">
              <span class="radio-check" v-if="selectedCoupon && selectedCoupon.id === coupon.id">✓</span>
            </div>
          </div>
        </div>
        
        <!-- 空状态 -->
        <div class="empty-hint" v-if="availableCoupons.length === 0 && !selectedCoupon">
          <div class="empty-icon">🎫</div>
          <p>暂无可使用的优惠券</p>
          <p class="empty-tip">当前金额不满足优惠券使用条件，或去领券中心领取更多优惠吧~</p>
          <div class="go-coupon-btn" @click="goToCouponCenter">
            去领券
          </div>
        </div>
      </div>
      
      <div class="dialog-footer">
        <div class="cancel-btn" @click="close">取消</div>
        <div class="confirm-btn" @click="confirm">确定</div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'CouponSelect',
  props: {
    visible: {
      type: Boolean,
      default: false
    },
    availableCoupons: {
      type: Array,
      default: () => []
    },
    selectedCoupon: {
      type: Object,
      default: null
    },
    currentAmount: {
      type: Number,
      default: 0
    }
  },
  data () {
    return {
      tempSelectedCoupon: null
    }
  },
  watch: {
    visible (val) {
      if (val) {
        this.tempSelectedCoupon = this.selectedCoupon
      }
    }
  },
  computed: {
    allCoupons () {
      const all = [...this.availableCoupons]
      const receivedIds = this.availableCoupons.map(c => c.id)
      
      return all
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
    isUsable (coupon) {
      return this.currentAmount >= coupon.minAmount
    },
    selectNone () {
      this.tempSelectedCoupon = null
    },
    selectCoupon (coupon) {
      if (!this.isUsable(coupon)) {
        return
      }
      this.tempSelectedCoupon = coupon
    },
    close () {
      this.$emit('update:visible', false)
    },
    confirm () {
      this.$emit('select-coupon', this.tempSelectedCoupon)
      this.close()
    },
    goToCouponCenter () {
      this.close()
      this.$router.push('/coupon-center')
    }
  }
}
</script>

<style lang="less" scoped>
.coupon-select-dialog {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  z-index: 2000;
  display: flex;
  align-items: flex-end;
  justify-content: center;
}

.dialog-container {
  width: 100%;
  max-width: 750px;
  max-height: 80vh;
  background: #fff;
  border-radius: 1.5rem 1.5rem 0 0;
  display: flex;
  flex-direction: column;
  transform: translateY(100%);
  transition: transform 0.3s ease;
}

.dialog-container.slide-up {
  transform: translateY(0);
}

.dialog-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.2rem 1.5rem;
  border-bottom: 1px solid #f0f0f0;
  flex-shrink: 0;
}

.header-title {
  font-size: 1.5rem;
  font-weight: 600;
  color: #333;
}

.header-close {
  width: 2.5rem;
  height: 2.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 2.2rem;
  color: #999;
  cursor: pointer;
  transition: all 0.2s ease;
  
  &:active {
    color: #666;
    transform: scale(0.9);
  }
}

.dialog-content {
  flex: 1;
  overflow-y: auto;
  padding: 1rem;
  background: #fafafa;
}

.section-title {
  font-size: 1.2rem;
  color: #666;
  padding: 0.5rem 0;
  margin-bottom: 0.5rem;
}

.coupon-option {
  display: flex;
  background: #fff;
  border-radius: 1rem;
  padding: 1rem;
  margin-bottom: 0.8rem;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  transition: all 0.2s ease;
  position: relative;
  
  &.selected {
    border: 2px solid #667eea;
  }
  
  &.disabled {
    opacity: 0.6;
  }
  
  &:active:not(.disabled) {
    transform: scale(0.98);
  }
}

.coupon-option.no-coupon {
  border: 1px dashed #ddd;
  background: #fff;
  
  &.selected {
    border: 2px solid #667eea;
    background: rgba(102, 126, 234, 0.05);
  }
}

.no-coupon-icon {
  font-size: 2.5rem;
  opacity: 0.5;
}

.coupon-option-left {
  width: 7rem;
  padding: 0.5rem 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 0.8rem;
  margin-right: 1rem;
  flex-shrink: 0;
  
  &.disabled {
    background: #e0e0e0;
  }
}

.coupon-value {
  display: flex;
  align-items: baseline;
  color: #fff;
  font-weight: bold;
  
  .disabled & {
    color: #999;
  }
}

.currency {
  font-size: 1rem;
  margin-right: 0.1rem;
}

.value {
  font-size: 2.2rem;
  line-height: 1;
}

.unit {
  font-size: 1.2rem;
  margin-left: 0.2rem;
}

.coupon-condition {
  font-size: 0.9rem;
  color: rgba(255, 255, 255, 0.85);
  margin-top: 0.3rem;
  
  .disabled & {
    color: #999;
  }
}

.coupon-option-middle {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding-right: 0.5rem;
  min-width: 0;
}

.coupon-name {
  font-size: 1.3rem;
  font-weight: 600;
  color: #333;
  margin-bottom: 0.3rem;
}

.coupon-desc {
  font-size: 1.1rem;
  color: #666;
  margin-bottom: 0.2rem;
}

.coupon-valid {
  font-size: 0.95rem;
  color: #999;
}

.coupon-notice {
  font-size: 0.95rem;
  color: #f5576c;
  margin-top: 0.2rem;
}

.coupon-option-right {
  display: flex;
  align-items: center;
  justify-content: center;
  padding-left: 0.5rem;
  flex-shrink: 0;
}

.radio-circle {
  width: 2rem;
  height: 2rem;
  border: 2px solid #ddd;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
  
  &.checked {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    border-color: #667eea;
  }
  
  &.disabled {
    border-color: #e0e0e0;
    
    &.checked {
      background: #ccc;
      border-color: #ccc;
    }
  }
}

.radio-check {
  color: #fff;
  font-size: 1.2rem;
  font-weight: bold;
}

.empty-hint {
  padding: 4rem 2rem;
  text-align: center;
}

.empty-icon {
  font-size: 4rem;
  margin-bottom: 1rem;
  opacity: 0.4;
}

.empty-hint p {
  color: #999;
  font-size: 1.3rem;
  margin-bottom: 0.5rem;
}

.empty-tip {
  font-size: 1.1rem !important;
  color: #bbb !important;
}

.go-coupon-btn {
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
  
  &:active {
    transform: scale(0.95);
    box-shadow: 0 2px 6px rgba(102, 126, 234, 0.3);
  }
}

.dialog-footer {
  display: flex;
  padding: 1rem 1.5rem;
  border-top: 1px solid #f0f0f0;
  background: #fff;
  flex-shrink: 0;
  gap: 1rem;
}

.cancel-btn {
  flex: 1;
  height: 3.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f0f0f0;
  border-radius: 2rem;
  font-size: 1.4rem;
  font-weight: 500;
  color: #666;
  transition: all 0.2s ease;
  
  &:active {
    background: #e0e0e0;
  }
}

.confirm-btn {
  flex: 1;
  height: 3.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 2rem;
  font-size: 1.4rem;
  font-weight: 600;
  color: #fff;
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
  transition: all 0.2s ease;
  
  &:active {
    transform: scale(0.95);
    box-shadow: 0 2px 6px rgba(102, 126, 234, 0.3);
  }
}
</style>
