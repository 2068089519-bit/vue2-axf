<template>
  <div class="page-orders">
    <HeaderGray headerTitle="全部订单" back="true"></HeaderGray>
    <div class="main">
      <div class="order-tabs">
        <span 
          class="order-tab" 
          :class="{'active': activeTab === 'all'}" 
          @click="activeTab = 'all'"
        >
          全部
        </span>
        <span 
          class="order-tab" 
          :class="{'active': activeTab === 'pending'}" 
          @click="activeTab = 'pending'"
        >
          待付款
        </span>
        <span 
          class="order-tab" 
          :class="{'active': activeTab === 'shipping'}" 
          @click="activeTab = 'shipping'"
        >
          待收货
        </span>
        <span 
          class="order-tab" 
          :class="{'active': activeTab === 'completed'}" 
          @click="activeTab = 'completed'"
        >
          已完成
        </span>
      </div>
      
      <div class="order-list" v-if="filteredOrders.length > 0">
        <div class="order-item" v-for="order in filteredOrders" :key="order.orderNo">
          <div class="order-header">
            <span class="order-no">订单号：{{order.orderNo}}</span>
            <span class="order-status" :class="getStatusClass(order.status)">
              {{getStatusText(order.status)}}
            </span>
          </div>
          
          <div class="order-goods">
            <div class="goods-item" v-for="item in order.items" :key="item.id">
              <div class="goods-img">
                <img v-lazy="item.product_img">
              </div>
              <div class="goods-info">
                <div class="goods-name">{{item.product_name}}</div>
                <div class="goods-row">
                  <span class="goods-price">￥{{item.product_price}}</span>
                  <span class="goods-num">x{{item.num}}</span>
                </div>
              </div>
            </div>
          </div>
          
          <div class="order-address" v-if="order.address">
            <div class="address-icon">📍</div>
            <div class="address-info">
              <div class="address-contact">
                {{order.address.linkman}} {{order.address.sex === 0 ? '先生' : '女士'}}
                <span class="address-phone">{{order.address.phone}}</span>
              </div>
              <div class="address-detail">
                {{order.address.city}} {{order.address.site}} {{order.address.detailSite}}
              </div>
            </div>
          </div>
          
          <div class="order-footer">
            <div class="order-time">
              下单时间：{{formatTime(order.createTime)}}
            </div>
            <div class="order-total">
              共{{getTotalNum(order.items)}}件商品 合计：
              <span class="redfont">￥{{order.total.toFixed(2)}}</span>
            </div>
          </div>
          
          <div class="order-actions" v-if="order.status === 'pending'">
            <span class="action-btn cancel" @click="cancelOrder(order)">取消订单</span>
            <span class="action-btn pay" @click="payOrder(order)">去付款</span>
          </div>
          <div class="order-actions" v-if="order.status === 'shipping'">
            <span class="action-btn confirm" @click="confirmOrder(order)">确认收货</span>
          </div>
        </div>
      </div>
      
      <div class="empty-order" v-else>
        <div class="empty-icon">📋</div>
        <div class="empty-text">暂无订单</div>
        <router-link to="/category" class="empty-btn">去逛逛</router-link>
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
      activeTab: 'all'
    }
  },
  computed: {
    orders () {
      return this.$store.state.orders
    },
    filteredOrders () {
      if (this.activeTab === 'all') {
        return this.orders
      }
      return this.orders.filter(order => order.status === this.activeTab)
    }
  },
  created () {
    if (!this.$store.state.user.id) {
      this.$msg('提示', '未登录，请登录')
        .then(action => {
          this.$router.push('/login')
        })
    }
  },
  methods: {
    getStatusText (status) {
      const statusMap = {
        pending: '待付款',
        paid: '已付款',
        shipping: '配送中',
        completed: '已完成',
        cancelled: '已取消'
      }
      return statusMap[status] || status
    },
    getStatusClass (status) {
      return 'status-' + status
    },
    formatTime (timeStr) {
      const date = new Date(timeStr)
      const year = date.getFullYear()
      const month = (date.getMonth() + 1).toString().padStart(2, '0')
      const day = date.getDate().toString().padStart(2, '0')
      const hour = date.getHours().toString().padStart(2, '0')
      const minute = date.getMinutes().toString().padStart(2, '0')
      return `${year}-${month}-${day} ${hour}:${minute}`
    },
    getTotalNum (items) {
      return items.reduce((sum, item) => sum + item.num, 0)
    },
    cancelOrder (order) {
      this.$msg('确认', '确定要取消该订单吗？')
        .then(action => {
          if (action === 'confirm') {
            this.$store.commit('UPDATE_ORDER_STATUS', {
              orderNo: order.orderNo,
              status: 'cancelled'
            })
            this.$msg('提示', '订单已取消')
          }
        })
    },
    payOrder (order) {
      this.$msg('确认', '是否确认付款？')
        .then(action => {
          if (action === 'confirm') {
            this.$store.commit('UPDATE_ORDER_STATUS', {
              orderNo: order.orderNo,
              status: 'shipping'
            })
            this.$msg('提示', '付款成功，商品已发货')
          }
        })
    },
    confirmOrder (order) {
      this.$msg('确认', '确定已收到货物？')
        .then(action => {
          if (action === 'confirm') {
            this.$store.commit('UPDATE_ORDER_STATUS', {
              orderNo: order.orderNo,
              status: 'completed'
            })
            this.$msg('提示', '确认收货成功')
          }
        })
    }
  }
}
</script>

<style lang="less" scoped>
@import url("../../styles/var.less");
@import url("../../styles/mixin.less");

.page-orders {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: #f5f5f5;
}

.main {
  bottom: 0;
}

.order-tabs {
  display: flex;
  background: #fff;
  padding: 0 1rem;
  border-bottom: 1px solid #f0f0f0;
  position: sticky;
  top: 0;
  z-index: 10;
}

.order-tab {
  flex: 1;
  text-align: center;
  padding: 1.2rem 0;
  font-size: 1.3rem;
  color: #666;
  position: relative;
  transition: color 0.2s ease;
  
  &.active {
    color: #667eea;
    font-weight: 600;
    
    &:after {
      content: '';
      position: absolute;
      bottom: 0;
      left: 50%;
      transform: translateX(-50%);
      width: 3rem;
      height: 0.25rem;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      border-radius: 0.125rem;
    }
  }
}

.order-list {
  padding: 1rem;
}

.order-item {
  background: #fff;
  border-radius: 0.8rem;
  margin-bottom: 1rem;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
}

.order-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem 1.2rem;
  border-bottom: 1px solid #f5f5f5;
}

.order-no {
  font-size: 1.2rem;
  color: #999;
}

.order-status {
  font-size: 1.2rem;
  font-weight: 500;
  
  &.status-pending {
    color: #ff9800;
  }
  &.status-paid {
    color: #2196f3;
  }
  &.status-shipping {
    color: #ff5722;
  }
  &.status-completed {
    color: #4caf50;
  }
  &.status-cancelled {
    color: #999;
  }
}

.order-goods {
  padding: 1rem 1.2rem;
}

.goods-item {
  display: flex;
  padding: 0.5rem 0;
  
  &:first-child {
    padding-top: 0;
  }
  &:last-child {
    padding-bottom: 0;
  }
}

.goods-img {
  width: 5.5rem;
  height: 5.5rem;
  flex-shrink: 0;
  border-radius: 0.5rem;
  overflow: hidden;
  background: #f5f5f5;
}

.goods-img img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.goods-info {
  flex: 1;
  padding-left: 1rem;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.goods-name {
  font-size: 1.3rem;
  color: #333;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  line-height: 1.5;
}

.goods-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.goods-price {
  font-size: 1.3rem;
  font-weight: 600;
  color: #f40;
}

.goods-num {
  font-size: 1.2rem;
  color: #999;
}

.order-address {
  display: flex;
  align-items: flex-start;
  padding: 1rem 1.2rem;
  background: #fafafa;
  border-top: 1px solid #f0f0f0;
}

.address-icon {
  font-size: 1.5rem;
  margin-right: 0.8rem;
  flex-shrink: 0;
}

.address-info {
  flex: 1;
  min-width: 0;
}

.address-contact {
  font-size: 1.3rem;
  color: #333;
  font-weight: 500;
  margin-bottom: 0.3rem;
}

.address-phone {
  color: #666;
  margin-left: 1rem;
  font-weight: 400;
}

.address-detail {
  font-size: 1.2rem;
  color: #666;
  line-height: 1.5;
}

.order-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem 1.2rem;
  border-top: 1px solid #f5f5f5;
}

.order-time {
  font-size: 1.1rem;
  color: #999;
}

.order-total {
  font-size: 1.2rem;
  color: #333;
}

.redfont {
  color: #f40;
  font-weight: 600;
  font-size: 1.5rem;
}

.order-actions {
  display: flex;
  justify-content: flex-end;
  padding: 0.8rem 1.2rem 1.2rem;
  border-top: 1px solid #f5f5f5;
  gap: 1rem;
}

.action-btn {
  padding: 0.6rem 2rem;
  border-radius: 2rem;
  font-size: 1.2rem;
  transition: all 0.2s ease;
  
  &.cancel {
    border: 1px solid #ddd;
    color: #666;
  }
  
  &.pay {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: #fff;
  }
  
  &.confirm {
    background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
    color: #fff;
  }
  
  &:active {
    transform: scale(0.98);
  }
}

.empty-order {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding-top: 30%;
}

.empty-icon {
  font-size: 5rem;
  opacity: 0.5;
  margin-bottom: 1.5rem;
}

.empty-text {
  font-size: 1.4rem;
  color: #999;
  margin-bottom: 2rem;
}

.empty-btn {
  padding: 0.8rem 3rem;
  border: 1px solid #667eea;
  border-radius: 2rem;
  color: #667eea;
  font-size: 1.3rem;
  font-weight: 500;
}
</style>
