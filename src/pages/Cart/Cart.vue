<template>
  <div class="page-cart">
    <HeaderGray headerTitle="购物车"/>
    <div class="main" v-show="carts.length>0">
      <table class="receive" width="100%">
        <tr>
          <th width="28%">
            <!-- 两个英文字符等于一个中文字的宽度 -->
            收<span class="text-hidden">a</span>货<span class="text-hidden">a</span>人
          </th>
          <td>{{user.selectSite.linkman}} {{user.selectSite.sex === 0 ? '先生': '女士'}}</td>
          <router-link to="/site" tag="td" width="17%" rowspan="3" class="more extend-click">修改</router-link>
        </tr>
        <tr>
          <th>
            电<span class="text-hidden">中</span><span class="text-hidden">中</span>话
          </th>
          <td>{{user.selectSite.phone}}</td>
        </tr>
        <tr>
          <th>收货地址</th>
          <td>{{user.selectSite.city}} {{user.selectSite.site}} {{user.selectSite.detailSite}}</td>
        </tr>
      </table>
      <div class="cart-groups-wraper">
        <div class="cart-group">
          <div class="group-name">
            <span>闪送超市</span>
            <var>凑单专区</var>
          </div>
          <p class="group-proptext">¥0起送，22:00前满¥30免运费，22:00后满¥50免运费</p>
          <p class='group-receive more spline-top'>
            收货时间&nbsp;&nbsp;<select class="group-receive-select">
              <optgroup label="今天">
                <option value="30分钟送达">30分钟送达</option>
                <option value="15:00-16:00">15:00-16:00</option>
                <option value="16:00-17:00">16:00-17:00</option>
                <option value="17:00-18:00">17:00-18:00</option>
                <option value="18:00-19:00">18:00-19:00</option>
              </optgroup>
              <optgroup label="明天">
                <option value="明天 09:00-10:00">明天 09:00-10:00</option>
                <option value="明天 10:00-11:00">明天 10:00-11:00</option>
                <option value="明天 11:00-12:00">明天 11:00-12:00</option>
                <option value="明天 12:00-13:00">明天 12:00-13:00</option>
              </optgroup>
              <optgroup label="后天">
                <option value="后天 09:00-10:00">后天 09:00-10:00</option>
                <option value="后天 10:00-11:00">后天 10:00-11:00</option>
                <option value="后天 11:00-12:00">后天 11:00-12:00</option>
                <option value="后天 12:00-13:00">明天 12:00-13:00</option>
              </optgroup>
            </select>
            <span class="group-receive-ext">可预订</span>
          </p>
          <div class="group-comment spline-top spline-bottom f14 pl14">
            <span class="group-comment-txt">收货备注&nbsp;&nbsp;</span>
            <div class="group-comment-input-wrap">
              <input type="text" placeholder="可输入100字以内特殊要求内容" class="group-comment-input"/>
            </div>
          </div>
          
          <!-- 优惠券选择区域 -->
          <div class="coupon-section spline-top" v-if="hasChecked">
            <div class="coupon-select-wrapper" @click="openCouponSelect">
              <div class="coupon-select-left">
                <span class="coupon-icon">🎫</span>
                <span class="coupon-label">优惠券</span>
              </div>
              <div class="coupon-select-right">
                <template v-if="selectedCoupon">
                  <span class="coupon-selected-name">{{selectedCoupon.name}}</span>
                  <span class="coupon-selected-discount" v-if="selectedCoupon.type === 'fixed'">-¥{{selectedCoupon.discount}}</span>
                  <span class="coupon-selected-discount" v-else>-{{selectedCoupon.discount * 10}}折</span>
                </template>
                <template v-else>
                  <span class="coupon-placeholder">
                    <span v-if="availableCouponsForUse.length > 0">{{availableCouponsForUse.length}}张可用</span>
                    <span v-else>暂无可用</span>
                  </span>
                </template>
                <span class="coupon-arrow">›</span>
              </div>
            </div>
          </div>
          
          <div class="cart-list">
            <div 
              class="cart-item spline-bottom" 
              v-for="item in carts" 
              :key="item.id" 
              v-if="item.num>0"
            >
              <div class="cart-item-checkbox" :class="{'active': item.checked}" @click="changeChecked(item)"></div>
              <router-link :to="'/product-item/' + item.product_id" class="cart-item-content">
                <div class="cart-item-img">
                  <img v-lazy="item.product_img">
                </div>
                <div class="cart-item-info">
                  <div class="cart-item-name">{{item.product_name}}</div>
                  <div class="cart-item-row">
                    <span class="cart-item-price">￥{{item.product_price}}</span>
                    <div class="cart-item-operates">
                      <span class="operate-btn" @click.stop="subCart(item)">-</span>
                      <span class="operate-num">{{item.num}}</span>
                      <span class="operate-btn" @click.stop="addCart(item)">+</span>
                    </div>
                  </div>
                </div>
              </router-link>
              <div class="cart-item-delete" @click="deleteItem(item)">
                <span class="delete-icon">🗑️</span>
              </div>
            </div>
          </div>
          <div class="group-footer spline-bottom">
            <div class="footer-left">
              <span class="selectAll" :class="{'selectAll-true': checkedAll, 'selectAll-false': !checkedAll}" @click="changeCheckedAll">全选</span>
              <span class="footer-text" @click="deleteChecked" v-if="checkedCount > 0">删除选中({{checkedCount}})</span>
            </div>
            <div class="footer-right">
              <div class="price-info">
                <div class="price-row" v-if="selectedCoupon">
                  <span class="price-label">原价：</span>
                  <span class="price-original">￥{{total.toFixed(2)}}</span>
                </div>
                <div class="price-row" v-if="selectedCoupon">
                  <span class="price-label">优惠：</span>
                  <span class="price-discount">-￥{{discountAmount.toFixed(2)}}</span>
                </div>
                <div class="price-row">
                  <span class="price-label" v-if="selectedCoupon">实付：</span>
                  <span class="price-label" v-else>共：</span>
                  <span class="redfont price-final">￥{{finalTotal.toFixed(2)}}</span>
                </div>
              </div>
              <span class="group-btn yellowbg" @click="goCheckout" :class="{'disabled': !hasChecked}">
                结算({{checkedCount}})
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
    <!-- 购物车没有商品的时候显示 -->
    <div class="main" v-show="!(carts.length>0)">
      <div class="empty-notice theme-font-gray">
        <div class="notice-icon"></div>
        亲，购物车空空的耶~ <br>
        <router-link tag="span" class="theme-spline" to="/category">去逛逛</router-link>
      </div>
    </div>
    
    <!-- 优惠券选择弹窗 -->
    <CouponSelect
      :visible.sync="showCouponSelect"
      :availableCoupons="coupons.filter(c => !c.used)"
      :selectedCoupon="selectedCoupon"
      :currentAmount="total"
      @select-coupon="handleCouponSelect"
    />
  </div>
</template>
<script>
import HeaderGray from '@/components/Header-gray/Header-gray'
import CouponSelect from '@/components/CouponSelect/CouponSelect'
export default {
  components: {
    HeaderGray,
    CouponSelect
  },
  data () {
    return {
      showCouponSelect: false
    }
  },
  created () {
    if (!this.user.id) {
      this.$msg('提示', '未登录，请登录')
        .then(action => {
          this.$router.push('/login')
        })
    } else {
      if (!(this.sites.length > 0)) {
        this.$msg('提示', '没有选择地址，请选择地址')
          .then(action => {
            this.$router.push('/site')
          })
      }
    }
  },
  computed: {
    sites () {
      return this.$store.state.sites
    },
    carts () {
      return this.$store.state.carts
    },
    user () {
      return this.$store.state.user
    },
    coupons () {
      return this.$store.state.coupons
    },
    selectedCoupon () {
      return this.$store.state.selectedCoupon
    },
    total () {
      return this.$store.getters.total
    },
    availableCouponsForUse () {
      return this.coupons.filter(coupon => {
        if (coupon.used) return false
        if (this.total < coupon.minAmount) return false
        return true
      })
    },
    discountAmount () {
      if (!this.selectedCoupon) return 0
      const coupon = this.selectedCoupon
      if (coupon.type === 'fixed') {
        return coupon.discount
      } else {
        return this.total * (1 - coupon.discount)
      }
    },
    finalTotal () {
      return Math.max(0, this.total - this.discountAmount)
    },
    checkedAll () {
      if (this.carts.length === 0) return false
      let checkedAll = true
      for (let i = 0; i < this.carts.length; i++) {
        if (!this.carts[i].checked) {
          checkedAll = false
          break
        }
      }
      return checkedAll
    },
    checkedCount () {
      let count = 0
      for (let i = 0; i < this.carts.length; i++) {
        if (this.carts[i].checked) {
          count += this.carts[i].num
        }
      }
      return count
    },
    hasChecked () {
      return this.checkedCount > 0
    },
    checkedItems () {
      return this.carts.filter(item => item.checked)
    }
  },
  methods: {
    changeCheckedAll () {
      if (this.checkedAll) {
        this.$store.dispatch('checkedAllFalse') 
          .then(res => {
            this.$msg('提示', res.msg)
          })
      } else {
        this.$store.dispatch('checkedAllTrue')
          .then(res => {
            this.$msg('提示', res.msg)
          })
      }
    },
    changeChecked (product) {
      this.$store.dispatch('changeChecked', product)
        .then(res => {
          this.$msg('提示', res.msg)
        })
    },
    addCart (product) {
      product.cartBol = true
      this.$store.dispatch('addCart', product)
        .then(res => { 
          this.$msg('提示', res.msg)
          this.$store.commit('RESET_CARTS', product)
        })
    },
    subCart (product) {
      product.cartBol = true
      let cloneProduct = Object.assign({}, product)
      this.$store.dispatch('subCart', product)
        .then(res => {
          cloneProduct.num--
          this.$store.commit('RESET_CARTS', cloneProduct)
          this.$msg('提示', res.msg)
        })
    },
    deleteItem (product) {
      this.$msg('确认', '确定要删除该商品吗？')
        .then(action => {
          if (action === 'confirm') {
            this.$store.dispatch('deleteCartItem', product)
              .then(res => {
                this.$msg('提示', res.msg)
              })
          }
        })
    },
    deleteChecked () {
      if (this.checkedItems.length === 0) {
        this.$msg('提示', '请先选择要删除的商品')
        return
      }
      this.$msg('确认', `确定要删除选中的${this.checkedCount}件商品吗？`)
        .then(action => {
          if (action === 'confirm') {
            this.$store.dispatch('deleteCheckedItems', this.checkedItems)
              .then(res => {
                this.$msg('提示', res.msg)
              })
          }
        })
    },
    openCouponSelect () {
      if (this.coupons.filter(c => !c.used).length === 0) {
        this.$msg('提示', '暂无可用优惠券，去领券中心领取吧~')
          .then(() => {
            this.$router.push('/coupon-center')
          })
        return
      }
      
      this.showCouponSelect = true
    },
    handleCouponSelect (coupon) {
      if (coupon) {
        if (this.total < coupon.minAmount) {
          this.$msg('提示', '当前金额不满足该优惠券使用条件')
          return
        }
        this.$store.dispatch('selectCoupon', coupon)
      } else {
        this.$store.dispatch('deselectCoupon')
      }
    },
    selectCoupon (coupon) {
      if (coupon) {
        this.$store.dispatch('selectCoupon', coupon)
      } else {
        this.$store.dispatch('deselectCoupon')
      }
    },
    goCheckout () {
      if (!this.hasChecked) {
        this.$msg('提示', '请先选择要结算的商品')
        return
      }
      
      if (this.selectedCoupon) {
        this.$store.commit('USE_COUPON', this.selectedCoupon.id)
        this.$store.dispatch('deselectCoupon')
      }
      
      this.$store.dispatch('createOrder', {
        items: this.checkedItems,
        total: this.finalTotal,
        originalTotal: this.total,
        discount: this.discountAmount,
        usedCoupon: this.selectedCoupon,
        address: this.user.selectSite
      })
        .then(res => {
          this.$msg('提示', '结算成功！')
            .then(() => {
              this.$router.push('/mine')
            })
        })
    }
  }
}
</script>
<style lang="less" scoped>
@import url("../../styles/var.less");
@import url("../../styles/mixin.less");

.page-cart{
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 5rem;
  background: linear-gradient(180deg, #f8f9fa 0%, #e9ecef 100%);
}
.main{
  bottom: 0;
  padding-bottom: 5rem;
}
.receive{
  font-size: @font-size-medium;
  font-weight: 400;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  margin: 1rem;
  border-radius: 1rem;
  overflow: hidden;
  padding: 1rem;
  box-shadow: 0 4px 15px rgba(102, 126, 234, 0.3);
}
.receive th{
  padding: .5rem 1rem .5rem 1.5rem;
  text-align: left;
  font-weight: 500;
  color: rgba(255,255,255,0.8);
  width: 6rem;
}
.receive td{
  color: #fff;
  font-weight: 500;
}
.empty-notice{
  padding-top: 30%;
  text-align: center;
  line-height: 3rem;
  font-size: @font-size-medium;
}
.notice-icon{
  width: 10rem;
  height: 10rem;
  border-radius: 5rem;
  background: url('./images/empty_addrlist.png') center center no-repeat;
  background-size: contain;
  margin: 0 auto 1rem;
}
.theme-spline{
  display: inline-block;
  border: 1px solid #667eea;
  padding: .6rem 3rem;
  border-radius: 2rem;
  color: #667eea;
  font-weight: 500;
  margin-top: 1rem;
}
.cart-group{
  padding-top: 0;
  font-size: 1.2rem;
  background-color: #fff;
  margin: 1rem;
  border-radius: 1rem;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0,0,0,0.05);
}
.cart-group .group-name{
  padding: 1rem 1.4rem;
  overflow: hidden;
  border-bottom: 1px solid #f0f0f0;
}
.cart-group .group-name>span{
  float: left;
  color: #333;
  font-weight: 600;
  font-size: 1.4rem;
}
.cart-group .group-name>var{
  float: right;
  height: 2rem;
  line-height: 2rem;
  border: 0.1rem solid #ff3800;
  border-radius: 1rem;
  width: 6rem;
  text-align: center;
  color: #e64f1a;
  font-size: 1.1rem;
}
.cart-group .group-name>span:before{
  content: '';
  display: inline-block;
  width: .4rem;
  height: 1.4rem;
  border-radius: .2rem;
  margin-right: .5rem;
  background-color: #ffd600;
  vertical-align: -0.1rem;
}
.group-proptext{
  color: #999;
  padding: 0.5rem 1.4rem;
  height: auto;
  line-height: 1.6;
  font-size: 1.1rem;
  background: #fafafa;
}
.group-receive{
  padding: 1rem 1.4rem;
  font-size: @font-size-medium;
  height: auto;
  line-height: 2rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.group-receive-select{
  color: #e64f1a;
  outline: none;
  border: none;
  font-size: @font-size-medium;
  background-color: transparent;
  appearance: none;
  padding-right: 1rem;
}
.group-comment{
  height: auto;
  line-height: 1.6;
  display: -webkit-flex;
  display: flex;
  padding: 0.8rem 1.4rem;
  align-items: center;
  background: #fafafa;
}
.group-comment-txt{
  float: left;
  color: #666;
  flex-shrink: 0;
}
.group-comment-input-wrap{
  flex:1;
  padding-left: 0.5rem;
}
.group-comment-input{
  height: 2.8rem;
  border: 1px solid #e0e0e0;
  border-radius: 0.4rem;
  width: 100%;
  box-sizing: border-box;
  outline: none;
  text-indent: .8rem;
  font-size: 1.2rem;
  background: #fff;
  &:focus {
    border-color: #667eea;
  }
}

.coupon-section{
  background: #fff;
  padding: 1rem 1.4rem;
}

.coupon-select-wrapper{
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.8rem 0;
  transition: all 0.3s ease;
  
  &:active{
    opacity: 0.8;
  }
}

.coupon-select-left{
  display: flex;
  align-items: center;
}

.coupon-icon{
  font-size: 1.6rem;
  margin-right: 0.5rem;
}

.coupon-label{
  font-size: 1.3rem;
  font-weight: 500;
  color: #333;
}

.coupon-select-right{
  display: flex;
  align-items: center;
}

.coupon-selected-name{
  font-size: 1.2rem;
  color: #667eea;
  font-weight: 500;
  margin-right: 0.5rem;
}

.coupon-selected-discount{
  font-size: 1.3rem;
  color: #f5576c;
  font-weight: 600;
  margin-right: 0.5rem;
}

.coupon-placeholder{
  font-size: 1.2rem;
  color: #999;
  margin-right: 0.3rem;
}

.coupon-arrow{
  font-size: 1.4rem;
  color: #667eea;
  font-weight: bold;
}

.cart-list{
  padding: 0;
}
.cart-item{
  display: flex;
  align-items: center;
  padding: 1rem;
  background: #fff;
  transition: background 0.2s ease;
  &:active{
    background: #fafafa;
  }
}
.cart-item-checkbox{
  width: 2.2rem;
  height: 2.2rem;
  flex-shrink: 0;
  background: url("./images/checkbox.png") center center no-repeat;
  -webkit-background-size: 100% 100%;
  background-size: 100% 100%;
  margin-right: 0.8rem;
}
.cart-item-checkbox.active{
  background-image: url("./images/checkbox-selectd.png");
}
.cart-item-content{
  flex: 1;
  display: flex;
  min-width: 0;
}
.cart-item-img{
  width: 6rem;
  height: 6rem;
  flex-shrink: 0;
  border-radius: 0.6rem;
  overflow: hidden;
  background: #f5f5f5;
}
.cart-item-img>img{
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.cart-item-info{
  flex: 1;
  padding-left: 1rem;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  min-width: 0;
}
.cart-item-name{
  font-size: 1.3rem;
  color: #333;
  font-weight: 500;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  line-height: 1.8;
}
.cart-item-row{
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.cart-item-price{
  color: #f40;
  font-size: 1.4rem;
  font-weight: 600;
}
.cart-item-operates{
  display: flex;
  align-items: center;
}
.operate-btn{
  width: 2.2rem;
  height: 2.2rem;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid #ddd;
  border-radius: 50%;
  font-size: 1.6rem;
  color: #d73e00;
  font-weight: 300;
  background: #fff;
}
.operate-num{
  min-width: 2.5rem;
  text-align: center;
  font-size: 1.3rem;
  font-weight: 500;
  color: #333;
}
.cart-item-delete{
  width: 3.5rem;
  height: 3.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  padding-left: 0.5rem;
}
.delete-icon{
  font-size: 1.8rem;
  opacity: 0.7;
  transition: opacity 0.2s ease;
  &:active{
    opacity: 1;
  }
}
.group-footer{
  height: 5rem;
  line-height: 5rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 0.8rem;
  background: #fff;
  border-top: 1px solid #f0f0f0;
  position: fixed;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 100%;
  max-width: 750px;
  z-index: 10;
  box-shadow: 0 -2px 10px rgba(0,0,0,0.05);
  box-sizing: border-box;
}
.footer-left{
  display: flex;
  align-items: center;
  flex-shrink: 0;
  min-width: 0;
}
.footer-right{
  display: flex;
  align-items: center;
  flex: 1;
  justify-content: flex-end;
  min-width: 0;
}

.price-info{
  display: flex;
  flex-direction: column;
  justify-content: center;
  margin-right: 0.6rem;
  text-align: right;
  flex-shrink: 0;
  min-width: 0;
}

.price-row{
  display: flex;
  align-items: center;
  justify-content: flex-end;
  line-height: 1.3;
  white-space: nowrap;
}

.price-label{
  font-size: 0.9rem;
  color: #666;
  margin-right: 0.2rem;
}

.price-original{
  font-size: 0.95rem;
  color: #999;
  text-decoration: line-through;
}

.price-discount{
  font-size: 1rem;
  color: #667eea;
  font-weight: 500;
}

.price-final{
  font-size: 1.4rem !important;
}

.selectAll{
  display: flex;
  align-items: center;
  padding-left: 2.2rem;
  height: 2.2rem;
  background-repeat: no-repeat;
  background-position: left center;
  -webkit-background-size: 1.8rem 1.8rem;
  background-size: 1.8rem 1.8rem;
  font-size: 1.2rem;
  color: #333;
  margin-right: 0.5rem;
  flex-shrink: 0;
}
.selectAll-false{
  background-image: url("./images/checkbox.png");
}
.selectAll-true{
  background-image: url('./images/checkbox-selectd.png');
}
.footer-text{
  font-size: 1rem;
  color: #667eea;
  margin-right: 0.3rem;
  flex-shrink: 0;
  white-space: nowrap;
}
.total-text{
  font-size: 1rem;
  color: #333;
  margin-right: 0.5rem;
}
.redfont{
  color: #f40;
  font-weight: 600;
  font-size: 1.3rem;
}
.group-btn{
  height: 3rem;
  line-height: 3rem;
  float: right;
  width: auto;
  min-width: 7rem;
  text-align: center;
  border-radius: 1.5rem;
  padding: 0 1.2rem;
  font-size: 1.2rem;
  font-weight: 600;
  color: #fff;
  transition: all 0.2s ease;
  flex-shrink: 0;
  
  &.disabled{
    background: #ccc !important;
    color: #999 !important;
  }
  
  &:active:not(.disabled){
    transform: scale(0.98);
  }
}
</style>


