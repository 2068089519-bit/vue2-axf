<template>
  <div class="home">
    <HeaderYellow @search="handleSearch" @search-input="handleSearchInput"/>
    <div class="main">
      <!-- bannar轮播图 -->
      <div class="bannar" v-if="!isSearching">
        <mt-swipe :auto="4000">
          <mt-swipe-item v-for="(item, index) in bannar" :key="item.id">
            <img v-lazy="item.bannar_img">
          </mt-swipe-item>
        </mt-swipe>
      </div>

      <!-- 快捷入口 -->
      <div class="quick-entrance" v-if="!isSearching">
        <div class="entrance-item" v-for="(item, index) in quickEntrance" :key="index" @click="goToPage(item.path)">
          <div class="entrance-icon" :style="{background: item.bgColor}">
            {{item.icon}}
          </div>
          <span class="entrance-text">{{item.name}}</span>
        </div>
      </div>

      <!-- 限时抢购 -->
      <div class="flash-sale" v-if="!isSearching">
        <div class="section-header">
          <div class="header-left">
            <span class="header-icon">⚡</span>
            <span class="header-title">限时抢购</span>
            <span class="countdown" v-if="countdownTime > 0">
              <span class="time-box">{{formatTime(countdownTime).hours}}</span>:
              <span class="time-box">{{formatTime(countdownTime).minutes}}</span>:
              <span class="time-box">{{formatTime(countdownTime).seconds}}</span>
            </span>
          </div>
          <span class="header-more" @click="goToFlashSale">更多 ›</span>
        </div>
        <div class="flash-swipe-wrapper">
          <mt-swipe :auto="2000" :showIndicators="true" class="flash-swipe">
            <mt-swipe-item v-for="(page, pageIndex) in flashProductPages" :key="pageIndex">
              <div class="flash-page">
                <div class="flash-item" v-for="(item, index) in page" :key="index" @click="goToProduct(item.id)">
                  <div class="flash-img-wrapper">
                    <img class="flash-img" :src="item.imgs.min" alt="">
                    <div class="flash-tag">
                      <span class="discount">{{item.discount}}折</span>
                    </div>
                  </div>
                  <div class="flash-info">
                    <p class="flash-name">{{item.name}}</p>
                    <div class="flash-price">
                      <span class="current-price">¥{{item.salePrice}}</span>
                      <span class="original-price">¥{{item.price}}</span>
                    </div>
                    <div class="flash-progress">
                      <div class="progress-bar">
                        <div class="progress-fill" :style="{width: item.soldPercent + '%'}"></div>
                      </div>
                      <span class="sold-text">已抢{{item.soldPercent}}%</span>
                    </div>
                  </div>
                </div>
              </div>
            </mt-swipe-item>
          </mt-swipe>
        </div>
      </div>

      <!-- 搜索结果标题 -->
      <div class="search-result-title" v-if="isSearching">
        搜索结果："{{searchKeyword}}"
        <span class="clear-search" @click="clearSearch">×</span>
      </div>

      <!-- 首页商品列表 -->
      <ul class="acts-category">
        <li class="acts-category-item" v-for="(item, index) in filteredCategories" :key="item.id">
          <!-- 列表的标题 -->
          <div class="acts-category-title">
            <span :style="{color: item.color, 'border-color': item.color}">{{item.name}}</span>
            <a href="#/category" v-if="!isSearching">更多&gt;</a>
          </div>
          <img class="category-item-banner" :src="item.category_img" v-if="!isSearching">
          <ul class="acts-category-item-goodsList">
            <router-link tag="li" v-for="(product, ind) in item.products" :key="product.id" v-if="ind < 3" :to="'/product-item/' + product.id">
              <img v-lazy="product.imgs.min" :ref="'home' + product.id">
              <p class="category-name">{{product.name}}</p>
              <div class="product-specifics">
                <div class="product-specifics-left">
                  <p>{{product.unit}}ml</p>
                  <p>￥{{product.price}}</p>
                </div>
                <!-- 添加到购物车按钮 -->
                <div class="product-specifics-right" @click.stop="addCart(product)">+</div>
              </div>
            </router-link>
          </ul>
        </li>
      </ul>

      <!-- 品牌专区 -->
      <div class="brand-section" v-if="!isSearching">
        <div class="section-header">
          <div class="header-left">
            <span class="header-icon">🏷️</span>
            <span class="header-title">品牌专区</span>
          </div>
          <span class="header-more" @click="goToBrands">更多 ›</span>
        </div>
        <div class="brand-list">
          <div class="brand-item" v-for="(brand, index) in brands" :key="index">
            <div class="brand-card" :style="{background: brand.bgColor}">
              <div class="brand-logo">{{brand.icon}}</div>
              <span class="brand-name">{{brand.name}}</span>
              <span class="brand-desc">{{brand.desc}}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- 猜你喜欢 -->
      <div class="guess-like" v-if="!isSearching">
        <div class="section-header">
          <div class="header-left">
            <span class="header-icon">💡</span>
            <span class="header-title">猜你喜欢</span>
          </div>
        </div>
        <div class="guess-grid">
          <div class="guess-item" v-for="(item, index) in guessProducts" :key="index" @click="goToProduct(item.id)">
            <div class="guess-img-wrapper">
              <img class="guess-img" :src="item.imgs.min" alt="">
            </div>
            <div class="guess-info">
              <p class="guess-name">{{item.name}}</p>
              <div class="guess-price">
                <span class="guess-current">¥{{item.price}}</span>
                <span class="guess-sales">已售{{item.sales}}件</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 底部提示 -->
      <div class="bottom-hint" v-if="!isSearching">
        <span class="hint-icon">🛒</span>
        <span class="hint-text">已加载全部商品</span>
      </div>

      <!-- 无搜索结果提示 -->
      <div class="no-result" v-if="isSearching && filteredCategories.length === 0">
        <div class="no-result-icon">🔍</div>
        <p>未找到相关商品</p>
        <p class="no-result-tip">试试其他关键词吧~</p>
      </div>
    </div>
  </div>
</template>
<script>
import HeaderYellow from '@/components/Header-yellow/Header-yellow'
import api from '@/api'
export default {
  data () {
    return {
      bannar: [],
      searchKeyword: '',
      isSearching: false,
      countdownTime: 7200,
      countdownTimer: null,
      quickEntrance: [
        { name: '新人专享', icon: '🎉', bgColor: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)', path: 'newUser' },
        { name: '领券中心', icon: '🎫', bgColor: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', path: 'coupon' },
        { name: '积分商城', icon: '🎁', bgColor: 'linear-gradient(135deg, #4ECDC4 0%, #44A08D 100%)', path: 'points' },
        { name: '限时秒杀', icon: '⚡', bgColor: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)', path: 'flash' },
        { name: '品牌特卖', icon: '🏷️', bgColor: 'linear-gradient(135deg, #a18cd1 0%, #fbc2eb 100%)', path: 'brand' },
        { name: '免费试用', icon: '🎯', bgColor: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)', path: 'trial' },
        { name: '会员中心', icon: '👑', bgColor: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', path: 'vip' },
        { name: '客服中心', icon: '💬', bgColor: 'linear-gradient(135deg, #4ECDC4 0%, #44A08D 100%)', path: 'service' }
      ],
      flashProducts: [],
      brands: [
        { name: '蒙牛', icon: '🥛', desc: '满99减20', bgColor: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' },
        { name: '伊利', icon: '🥛', desc: '第2件5折', bgColor: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)' },
        { name: '可口可乐', icon: '🥤', desc: '满59减10', bgColor: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)' },
        { name: '乐事', icon: '🍟', desc: '买3送1', bgColor: 'linear-gradient(135deg, #4ECDC4 0%, #44A08D 100%)' },
        { name: '康师傅', icon: '🍜', desc: '满39减5', bgColor: 'linear-gradient(135deg, #a18cd1 0%, #fbc2eb 100%)' },
        { name: '蓝月亮', icon: '🧴', desc: '第2件半价', bgColor: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }
      ],
      guessProducts: []
    }
  },
  created () {
    this.$http.get(api.host + '/bannar')
      .then(res => {
        this.bannar = res.data
      })
    this.initFlashProducts()
    this.initGuessProducts()
    this.startCountdown()
  },
  beforeDestroy () {
    if (this.countdownTimer) {
      clearInterval(this.countdownTimer)
    }
  },
  components: {
    HeaderYellow
  },
  computed: {
    computedCategories () {
      return this.$store.state.computedCategories
    },
    filteredCategories () {
      if (!this.isSearching || !this.searchKeyword.trim()) {
        return this.computedCategories
      }
      
      const keyword = this.searchKeyword.toLowerCase().trim()
      const result = []
      
      this.computedCategories.forEach(category => {
        const filteredProducts = category.products.filter(product => {
          return product.name.toLowerCase().includes(keyword)
        })
        
        if (filteredProducts.length > 0) {
          result.push({
            ...category,
            products: filteredProducts
          })
        }
      })
      
      return result
    },
    user () {
      return this.$store.state.user
    },
    flashProductPages () {
      const itemsPerPage = 3
      const pages = []
      for (let i = 0; i < this.flashProducts.length; i += itemsPerPage) {
        pages.push(this.flashProducts.slice(i, i + itemsPerPage))
      }
      return pages
    }
  },
  methods: {
    startCountdown () {
      this.countdownTimer = setInterval(() => {
        if (this.countdownTime > 0) {
          this.countdownTime--
        } else {
          this.countdownTime = 7200
        }
      }, 1000)
    },
    formatTime (seconds) {
      const hours = Math.floor(seconds / 3600)
      const minutes = Math.floor((seconds % 3600) / 60)
      const secs = seconds % 60
      return {
        hours: hours.toString().padStart(2, '0'),
        minutes: minutes.toString().padStart(2, '0'),
        seconds: secs.toString().padStart(2, '0')
      }
    },
    initFlashProducts () {
      this.$http.get(api.host + '/products?_limit=4')
        .then(res => {
          this.flashProducts = res.data.map((item, index) => ({
            ...item,
            salePrice: (item.price * 0.8).toFixed(1),
            discount: 8,
            soldPercent: Math.floor(Math.random() * 60) + 20
          }))
        })
    },
    initGuessProducts () {
      this.$http.get(api.host + '/products?_start=5&_limit=6')
        .then(res => {
          this.guessProducts = res.data.map(item => ({
            ...item,
            sales: Math.floor(Math.random() * 1000) + 100
          }))
        })
    },
    handleSearch (keyword) {
      this.searchKeyword = keyword
      this.isSearching = true
    },
    handleSearchInput (keyword) {
      if (keyword) {
        this.searchKeyword = keyword
        this.isSearching = true
      }
    },
    clearSearch () {
      this.searchKeyword = ''
      this.isSearching = false
    },
    goToPage (path) {
      const messages = {
        newUser: '新人专享活动即将上线',
        points: '积分商城功能开发中',
        flash: '限时秒杀活动即将开始',
        brand: '品牌特卖专区开发中',
        trial: '免费试用活动即将上线',
        vip: '会员中心功能开发中'
      }
      
      if (path === 'service') {
        this.$openServiceDialog()
        return
      }
      
      if (path === 'coupon') {
        this.openCouponCenter()
        return
      }
      
      this.$msg('提示', messages[path] || '功能开发中...')
    },
    openCouponCenter () {
      this.$router.push('/coupon-center')
    },
    goToFlashSale () {
      this.$msg('提示', '限时秒杀活动即将开始')
    },
    goToBrands () {
      this.$msg('提示', '品牌专区功能开发中')
    },
    goToProduct (id) {
      this.$router.push('/product-item/' + id)
    },
    addCart (product) {
      if (this.user.id) {
        product.product_id = product.id
        this.$store.dispatch('addCart', product)
          .then(res => { 
            let pos = this.$refs['home' + product.id][0].getBoundingClientRect()
            let cartPos = this.$store.state.cartPos
            let obj = {
              src: product.imgs.min,
              width: pos.width,
              height: pos.height,
              start: {
                left: pos.left,
                top: pos.top
              },
              end: {
                left: cartPos.left,
                top: cartPos.top
              }
            }
            this.$addCart(obj)
            product.num++
          })
      } else {
        this.$msg('提示', '未登录,请登录')
          .then(action => {
            this.$router.push('/login')
          })
      }
    }
  }
}
</script>
<style lang="less" scoped>
.home{
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 5rem;
}
.main{
  bottom: 0;
}
.bannar{
  height: 14rem;
  img{
    width: 100%;
  }
}
.quick-entrance{
  display: flex;
  flex-wrap: wrap;
  background: #fff;
  padding: 1rem 0 0.5rem;
  margin-bottom: 0.8rem;
}
.entrance-item{
  width: 25%;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding-bottom: 1rem;
  transition: all 0.3s ease;
  
  &:active{
    transform: scale(0.95);
  }
}
.entrance-icon{
  width: 3.5rem;
  height: 3.5rem;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.8rem;
  margin-bottom: 0.5rem;
  box-shadow: 0 4px 12px rgba(0,0,0,0.1);
}
.entrance-text{
  font-size: 1.1rem;
  color: #333;
  font-weight: 500;
}
.flash-sale{
  background: #fff;
  margin: 0 0.8rem 0.8rem;
  border-radius: 0.8rem;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0,0,0,0.05);
}
.section-header{
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem 1.2rem;
  border-bottom: 1px solid #f0f0f0;
}
.header-left{
  display: flex;
  align-items: center;
}
.header-icon{
  font-size: 1.6rem;
  margin-right: 0.5rem;
}
.header-title{
  font-size: 1.5rem;
  font-weight: 600;
  color: #333;
}
.countdown{
  display: flex;
  align-items: center;
  margin-left: 1rem;
}
.time-box{
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 2rem;
  height: 1.8rem;
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
  color: #fff;
  font-size: 1.1rem;
  font-weight: 600;
  border-radius: 0.3rem;
  padding: 0 0.3rem;
}
.header-more{
  font-size: 1.2rem;
  color: #667eea;
}
.flash-swipe-wrapper{
  position: relative;
}

.flash-swipe{
  height: auto !important;
  min-height: 18rem;
}

.flash-page{
  display: flex;
  padding: 1rem;
  gap: 0.8rem;
  justify-content: flex-start;
  align-items: stretch;
}

.flash-list{
  display: flex;
  padding: 1rem;
  gap: 0.8rem;
  overflow-x: auto;
  
  &::-webkit-scrollbar{
    display: none;
  }
}
.flash-item{
  flex-shrink: 0;
  width: 12rem;
  transition: all 0.3s ease;
  
  &:active{
    transform: scale(0.98);
  }
}
.flash-img-wrapper{
  position: relative;
  width: 100%;
  height: 10rem;
  border-radius: 0.6rem;
  overflow: hidden;
  margin-bottom: 0.6rem;
}
.flash-img{
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.flash-tag{
  position: absolute;
  top: 0.5rem;
  left: 0.5rem;
}
.discount{
  display: inline-block;
  padding: 0.2rem 0.5rem;
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
  color: #fff;
  font-size: 1rem;
  font-weight: 600;
  border-radius: 0.3rem;
}
.flash-info{
  padding: 0 0.2rem;
}
.flash-name{
  font-size: 1.1rem;
  color: #333;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  margin-bottom: 0.4rem;
}
.flash-price{
  display: flex;
  align-items: baseline;
  margin-bottom: 0.4rem;
}
.current-price{
  font-size: 1.4rem;
  font-weight: 600;
  color: #f5576c;
  margin-right: 0.5rem;
}
.original-price{
  font-size: 1rem;
  color: #999;
  text-decoration: line-through;
}
.flash-progress{
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.progress-bar{
  flex: 1;
  height: 0.8rem;
  background: #f0f0f0;
  border-radius: 0.4rem;
  overflow: hidden;
  margin-right: 0.5rem;
}
.progress-fill{
  height: 100%;
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
  border-radius: 0.4rem;
  transition: width 0.3s ease;
}
.sold-text{
  font-size: 1rem;
  color: #f5576c;
  white-space: nowrap;
}
.search-result-title{
  padding: 1rem 1.2rem;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #fff;
  font-size: 1.3rem;
  font-weight: 600;
  display: flex;
  justify-content: space-between;
  align-items: center;
  
  .clear-search{
    width: 2rem;
    height: 2rem;
    border-radius: 50%;
    background: rgba(255,255,255,0.2);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 1.8rem;
    cursor: pointer;
    transition: all 0.3s ease;
    
    &:active{
      background: rgba(255,255,255,0.4);
      transform: scale(0.95);
    }
  }
}
.no-result{
  padding: 4rem 2rem;
  text-align: center;
  
  .no-result-icon{
    font-size: 5rem;
    margin-bottom: 1rem;
    opacity: 0.5;
  }
  
  p{
    color: #999;
    font-size: 1.4rem;
    margin-bottom: 0.5rem;
  }
  
  .no-result-tip{
    font-size: 1.2rem;
    color: #bbb;
  }
}
.acts-category-item{
  background-color: #fff;
  padding: 1.4rem 0.9rem;
  margin-bottom: 0.8rem;
  border-radius: 0.8rem;
  box-shadow: 0 2px 8px rgba(0,0,0,0.05);
} 
.acts-category-title{
  overflow: hidden;
  margin-bottom: 0.8rem;
}
.acts-category-title>span{
  float: left;
  border-left: 0.4rem solid #667eea;
  color: #667eea;
  text-indent: 0.6rem;
  font-size: 1.5rem;
  font-weight: 600;
}
.acts-category-title>a{
  float: right;
  color: #667eea;
  font-size: 1.2rem;
  text-decoration: none;
}
.category-item-banner{
  width: 100%;
  margin: 0.9rem 0;
  border-radius: 0.6rem;
}
.acts-category-item-goodsList{
  overflow: hidden;
}
.acts-category-item-goodsList>li{
  width: 31.33333%;
  padding: 1% 1%;
  float: left;
  text-align: center;
  font-size: 1.2rem;
  background: #fff;
  border-radius: 0.6rem;
  transition: all 0.3s ease;
  cursor: pointer;
  position: relative;
  
  &:hover{
    background: #f8f9fa;
    box-shadow: 0 4px 12px rgba(0,0,0,0.08);
    transform: translateY(-2px);
  }
  
  &:active{
    transform: scale(0.98);
    background: #f0f0f0;
  }
}
.acts-category-item-goodsList>li:nth-child(3n-1){
  width: 33.33333%;
  border-left: 0.1rem solid #f0f0f0;
  border-right: 0.1rem solid #f0f0f0;
  box-sizing: border-box;
}
.acts-category-item-goodsList>li>img{
  width: 7rem;
  height: 7rem;
  border-radius: 0.4rem;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}
.product-specifics{
  overflow: hidden;
  margin-top: 1.5rem;
}
.product-specifics-left{
  float: left;
  text-align: left;
}
.product-specifics-right{
  float: right;
  width: 2.6rem;
  height: 2.6rem;
  border: none;
  border-radius: 50%;
  font-size: 1.8rem;
  color: #fff;
  text-align: center;
  line-height: 2.6rem;
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
  box-shadow: 0 2px 6px rgba(245, 87, 108, 0.4);
  transition: all 0.3s ease;
  cursor: pointer;
  user-select: none;
  
  &:hover{
    transform: scale(1.1);
    box-shadow: 0 4px 12px rgba(245, 87, 108, 0.5);
  }
  
  &:active{
    transform: scale(0.9);
    box-shadow: 0 1px 4px rgba(245, 87, 108, 0.3);
  }
}
.product-specifics-left>p:nth-child(1){
  color: #999;
  font-size: 1.1rem;
}
.product-specifics-left>p:nth-child(2){
  color: #f5576c;
  font-weight: 600;
  font-size: 1.3rem;
}
.category-name{
  white-space: nowrap;
  text-overflow:ellipsis;
  overflow: hidden;
  vertical-align: top;
  text-align: center;
  margin-top: 0.6rem;
  font-weight: 500;
  color: #333;
}
.brand-section{
  background: #fff;
  margin: 0 0.8rem 0.8rem;
  border-radius: 0.8rem;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0,0,0,0.05);
}
.brand-list{
  display: flex;
  flex-wrap: wrap;
  padding: 0.8rem;
  gap: 0.8rem;
}
.brand-item{
  width: calc(33.33% - 0.6rem);
}
.brand-card{
  padding: 1rem 0.8rem;
  border-radius: 0.6rem;
  text-align: center;
  transition: all 0.3s ease;
  
  &:active{
    transform: scale(0.95);
  }
}
.brand-logo{
  font-size: 2.5rem;
  margin-bottom: 0.5rem;
}
.brand-name{
  font-size: 1.2rem;
  font-weight: 600;
  color: #fff;
  margin-bottom: 0.3rem;
}
.brand-desc{
  font-size: 1rem;
  color: rgba(255,255,255,0.9);
}
.guess-like{
  background: #fff;
  margin: 0 0.8rem 0.8rem;
  border-radius: 0.8rem;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0,0,0,0.05);
}
.guess-grid{
  display: flex;
  flex-wrap: wrap;
  padding: 0.8rem;
  gap: 0.8rem;
}
.guess-item{
  width: calc(50% - 0.4rem);
  transition: all 0.3s ease;
  
  &:active{
    transform: scale(0.98);
  }
}
.guess-img-wrapper{
  width: 100%;
  height: 12rem;
  border-radius: 0.6rem;
  overflow: hidden;
  margin-bottom: 0.6rem;
}
.guess-img{
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.guess-info{
  padding: 0 0.2rem;
}
.guess-name{
  font-size: 1.2rem;
  color: #333;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  margin-bottom: 0.5rem;
}
.guess-price{
  display: flex;
  justify-content: space-between;
  align-items: baseline;
}
.guess-current{
  font-size: 1.5rem;
  font-weight: 600;
  color: #f5576c;
}
.guess-sales{
  font-size: 1rem;
  color: #999;
}
.bottom-hint{
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 2rem;
}
.hint-icon{
  font-size: 1.5rem;
  margin-right: 0.5rem;
  opacity: 0.5;
}
.hint-text{
  font-size: 1.2rem;
  color: #999;
}
</style>
