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
      <!-- 无搜索结果提示 -->
      <div class="no-result" v-if="isSearching && filteredCategories.length === 0">
        <p>未找到相关商品</p>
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
      isSearching: false
    }
  },
  created () {
    // 获取bannar
    this.$http.get(api.host + '/bannar')
      .then(res => {
        this.bannar = res.data
      })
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
    // 用户信息对象
    user () {
      return this.$store.state.user
    }
  },
  methods: {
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
    // 添加到购物车
    addCart (product) {
      // 首先验证是否登陆
      if (this.user.id) {
        // 已经登陆或者注册过了
        // 将商品添加到购物车
        // 追加product_id属性
        product.product_id = product.id
        this.$store.dispatch('addCart', product)
          .then(res => { 
            // this.$msg('提示', res.msg)
            // 获取点击对象所对应图片的位置信息
            let pos = this.$refs['home' + product.id][0].getBoundingClientRect()
            // 获取购物车按钮的位置信息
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
            // 更新或者添加成功了之后让num++
            product.num++
          })
      } else {
        // 没登录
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
.bannar{
  height: 14rem;
  img{
    width: 100%;
  }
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
  
  p{
    color: #999;
    font-size: 1.4rem;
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
</style>


