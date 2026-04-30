<template>
  <div class="home">
    <HeaderYellow @search="handleSearch" @search-input="handleSearchInput"/>
    <div class="main">
      <!-- 搜索结果标题 -->
      <div class="search-result-title" v-if="isSearching">
        搜索结果："{{searchKeyword}}"
        <span class="clear-search" @click="clearSearch">×</span>
      </div>
      <!-- 分类列表 -->
      <div class="category" v-if="!isSearching">
        <ul class="categories">
          <li v-for="(item, index) in computedCategories" :key="item.id" @click="changeCategories(index)">
            <span :class="{'active': activeCategory === index}">{{item.name}}</span>
          </li>
        </ul>
      </div>
      <div class="productList" @click="hideProductList">
        <!-- 搜索结果时不显示筛选 -->
        <div class="product-filter" :class="{'active': allCategories || ranking}" v-if="!isSearching">
          <!-- 全部分类和综合排序按钮 -->
          <div class="filter-titles">
            <div @click.stop="changeAllCategories" :class="{'active': allCategories}">
              <span>{{activeCid}}</span><var>&nbsp;</var>
            </div>
            <div @click.stop="changeRanking" :class="{'active': ranking}">
              <span>{{activeRanking}}</span><var>&nbsp;</var>
            </div>
          </div>
          <!-- 显示隐藏的全部分类 -->
          <div class="filter-items" v-show="allCategories">
            <ul>
              <li :class="{'active': activeCid === '全部分类'}" @click="changeCid('全部分类', 'all')">全部分类</li>
              <li v-for="(item, index) in computedCategories[activeCategory].cids" :key="item.cid_id" :class="{'active': activeCid === item.name}" @click="changeCid(item.name, index)">{{item.name}}</li>
            </ul>
          </div>
          <!-- 显示隐藏的综合排序 -->
          <div class="filter-items" v-show="ranking">
            <ul>
              <li v-for="(item, index) in rankingList" :key="item" :class="{'active': activeRanking===item}" @click="changeActiveRanking(item)">{{item}}</li>
            </ul>
          </div>
        </div>
        <ul class="productList-wrap" :class="{'search-mode': isSearching}">
          <router-link tag="li" :to="'/product-item/' + item.id" v-for="(item, index) in displayProducts" :key="item.id">
            <dl>
              <dt>
                <img v-lazy="item.imgs.min" :ref="'pro' + item.id">
              </dt>
              <dd class="nowrap product-item-title">
                {{item.name}}
              </dd>
              <dd class="product-specifics-wrap">
                <div class="product-specifics">
                  <span>{{item.unit}}ml</span>
                  <var>￥{{item.price}}</var>
                </div>
                <div class="product-operates">
                  <span class="inner" @click.stop="subCart(item)">-</span>
                  <span class="product-operates-item">{{item.num}}</span>
                  <span class="inner" @click.stop="addCart(item)">+</span>
                </div>
              </dd>
            </dl>
          </router-link>
        </ul>
        <!-- 无搜索结果提示 -->
        <div class="no-result" v-if="isSearching && displayProducts.length === 0">
          <p>未找到相关商品</p>
        </div>
      </div>
    </div>
  </div>
</template>
<script>
import HeaderYellow from '@/components/Header-yellow/Header-yellow'
export default {
  data () {
    return {
      // 激活的大分类, 保存的是分类的下标
      activeCategory: 0,
      // 激活的子分类, 保存的是子分类的名称
      activeCid: '全部分类',
      // 激活的子分类的下标,默认为all为全部分类
      activeCidIndex: 'all',
      // 控制全部分类列表显示隐藏的
      allCategories: false,
      // 综合排序的方式
      rankingList: ['综合排序', '价格最低', '价格最高'],
      // 激活的排序方式
      activeRanking: '综合排序',
      // 控制排序方式列表的显示隐藏
      ranking: false,
      // 搜索相关
      searchKeyword: '',
      isSearching: false
    }
  },
  components: {
    HeaderYellow
  },
  computed: {
    computedCategories () {
      return this.$store.state.computedCategories
    },
    // 激活的分类商品数据
    activeCategoryProducts () {
      return this.computedCategories[this.activeCategory].products
    },
    // 根据激活的子分类下标返回商品数据
    activeCidProducts () {
      if (this.activeCidIndex === 'all') {
        return this.activeCategoryProducts
      } else {
        let index = this.activeCidIndex
        return this.activeCategoryProducts.filter(item => item.cidsIndex === Number(index))
      }
    },
    // 搜索结果商品
    searchProducts () {
      if (!this.isSearching || !this.searchKeyword.trim()) {
        return []
      }
      
      const keyword = this.searchKeyword.toLowerCase().trim()
      let result = []
      
      this.computedCategories.forEach(category => {
        category.products.forEach(product => {
          if (product.name.toLowerCase().includes(keyword)) {
            result.push(product)
          }
        })
      })
      
      return result
    },
    // 对显示的商品列表进行排序
    sortProducts () {
      if (this.activeRanking === '综合排序') {
        return this.activeCidProducts
      } else if (this.activeRanking === '价格最低') {
        return this.activeCidProducts.sort((a, b) => a.price - b.price)
      } else {
        return this.activeCidProducts.sort((a, b) => b.price - a.price)
      }
    },
    // 最终显示的商品
    displayProducts () {
      if (this.isSearching) {
        return this.searchProducts
      }
      return this.sortProducts
    },
    // 用户信息对象
    user () {
      return this.$store.state.user
    },
    cartPos () {
      return this.$store.state.cartPos
    }
  },
  methods: {
    // 搜索相关方法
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
    // 从购物车中减少该商品的数量
    subCart (product) {
      if (this.user.id) {
        if (product.num > 0) {
          // 追加product_id属性
          product.product_id = product.id
          this.$store.dispatch('subCart', product)
            .then(res => {
              this.$msg('提示', res.msg)
              // 让当前商品的数量--
              product.num--
            })
        }
      } else {
        // 没登录
        this.$msg('提示', '未登录,请登录')
          .then(action => {
            this.$router.push('/login')
          })
      }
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
            // 走动画
            // 获取点击对象所对应图片的位置信息
            let pos = this.$refs['pro' + product.id][0].getBoundingClientRect()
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
    },
    // 更改激活的分类
    changeCategories (index) {
      this.activeCategory = index
      // 激活的子分类初始化
      this.activeCid = '全部分类'
      // 激活的排序方式初始化
      this.activeRanking = '综合排序'
    },
    // 切换全部分类列表的显示隐藏
    changeAllCategories () {
      this.allCategories = !this.allCategories
      this.ranking = false
    },
    // 切换激活的子分类
    changeCid (name, index) {
      this.activeCid = name
      this.activeCidIndex = index
    },
    // 切换激活的排序方式
    changeActiveRanking (item) {
      this.activeRanking = item
    },
    // 切换排序的显示隐藏
    changeRanking () {
      this.ranking = !this.ranking
      this.allCategories = false
    },
    // 让蒙版隐藏
    hideProductList () {
      this.ranking = false
      this.allCategories = false
    }
  }
}
</script>
<style lang="less" scoped>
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
.category{
  overflow: scroll;
  position: relative;
  height: 100%;
  background: linear-gradient(180deg, #f8f9fa 0%, #e9ecef 100%);
}
.categories{
  float: left;
  width: 23.4375%;
  font-size: 1.3rem;
  background: #fff;
}
.categories>li{
  padding: 0.3rem 0;
  text-align: center;
  box-sizing: border-box;
  border-bottom: 0.1rem solid #f0f0f0;
  transition: all 0.3s ease;
  
  &:active{
    background: #f8f9fa;
  }
}
.categories>li>span{
  display: block;
  height: 3.6rem;
  line-height: 3.6rem;
  padding-left: 0.6rem;
  color: #666;
  font-size: 1.2rem;
}
.categories>li>span.active{
  border-left: 0.3rem solid #667eea;
  padding-left: 0.3rem;
  background: linear-gradient(135deg, rgba(102, 126, 234, 0.1) 0%, rgba(118, 75, 162, 0.1) 100%);
  color: #667eea;
  font-weight: 600;
}
.productList{
  position: absolute;
  right: 0;
  top: 0;
  bottom: 0;
  width: 76%;
}
.product-filter{
  display: flex;
  display: -webkit-flex;
  flex-direction:column;
  -webkit-flex-direction:column;
  position: absolute;
  z-index: 2;
  width: 100%;
}
.product-filter.active{
  height: 100%;
}
.filter-titles{
  height: 1.8rem;
  padding: 1.1rem 0;
  background: linear-gradient(180deg, #fff 0%, #f8f9fa 100%);
  width: 100%;
  border-bottom: 0.1rem solid #e9ecef;
  box-shadow: 0 2px 8px rgba(0,0,0,0.05);
}
.filter-titles>div{
  float: left;
  width: 50%;
  height: 1.8rem;
  line-height: 1.8rem;
  text-align: center;
  font-size: 1.2rem;
  color: #666;
  font-weight: 500;
}
.filter-titles>div:nth-child(1){
  box-sizing:border-box;
  border-right: 0.1rem solid #e9ecef;
}
.filter-titles>div.active{
  color: #667eea;
}
.filter-titles>div>var{
  display: inline-block;
  width: 1.3rem;
  height: 1.8rem;
  line-height: 1.8rem;
  background: url("./images/icon-down.png") center center no-repeat;
  -webkit-background-size: 1rem 0.6rem;
  background-size: 1rem 0.6rem;
  -webkit-transition: 0.5s ease;
  -o-transition: 0.5s ease;
  transition: 0.5s ease;
  -webkit-transform: rotate(0deg);
  -ms-transform: rotate(0deg);
  -o-transform: rotate(0deg);
  transform: rotate(0deg);
  filter: grayscale(1);
  opacity: 0.6;
}
.filter-titles>div.active>var{
  -webkit-transform: rotate(-180deg);
  -ms-transform: rotate(-180deg);
  -o-transform: rotate(-180deg);
  transform: rotate(-180deg);
  filter: grayscale(0);
  opacity: 1;
}
.filter-items{
  flex:1;
  -webkit-flex:1;
  width: 100%;
  background-color: rgba(0,0,0,0.2);
}
.filter-items>ul{
  overflow: hidden;
  padding-bottom: 1rem;
  background-color: #fff;
  box-shadow: 0 4px 16px rgba(0,0,0,0.1);
}
.filter-items>ul>li{
  padding: 0.6rem 1rem;
  border: 0.1rem solid #e9ecef;
  border-radius: 2rem;
  float: left;
  margin: 0.8rem 0 0 0.8rem;
  background: #f8f9fa;
  color: #666;
  font-size: 1.1rem;
  transition: all 0.3s ease;
  
  &:active{
    transform: scale(0.95);
  }
}
.filter-items>ul>li.active{
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-color: #667eea;
  color: #fff;
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
}
.productList-wrap{
  position: absolute;
  top: 4.1rem;
  bottom: 0;
  width: 100%;
  overflow-y: scroll;
  background: linear-gradient(180deg, #f8f9fa 0%, #e9ecef 100%);
}
.productList-wrap.search-mode{
  top: 0;
  width: 100%;
  right: 0;
  left: 0;
}
.productList-wrap>li{
  border-bottom: 0.1rem solid #e9ecef;
  padding: 1rem;
  margin: 0.5rem;
  background: #fff;
  border-radius: 0.8rem;
  box-shadow: 0 2px 8px rgba(0,0,0,0.05);
  transition: all 0.3s ease;
  
  &:active{
    transform: scale(0.98);
    box-shadow: 0 1px 4px rgba(0,0,0,0.05);
  }
}
.productList-wrap>li>dl{
  overflow: hidden;
}
.productList-wrap>li>dl>dt{
  float: left;
  width: 7rem;
  height: 7rem;
  margin-right: 1rem;
  overflow: hidden;
  text-align: center;
  background: #f8f9fa;
  border-radius: 0.6rem;
}
.productList-wrap>li>dl>dt>img{
  width: 100%;
  height: 100%;
  object-fit: contain;
}
.productList-wrap>li>dl>dd{
  font-size: 1.2rem;
}
.product-item-title{
  margin-bottom: 2rem;
  color: #333;
  font-weight: 500;
  line-height: 1.5;
}
.product-specifics-wrap{
  overflow: hidden;
}
.product-specifics{
  float: left;
  width: 30%;
  overflow: hidden;
}
.product-specifics>span{
  display: block;
  color: #999;
  margin-bottom: 0.8rem;
  font-size: 1.1rem;
}
.product-specifics>var{
  color: #667eea;
  font-weight: 600;
  font-size: 1.4rem;
}
.product-operates{
  float: right;
  width: 70%;
  overflow: hidden;
  text-align: right;
}
.product-operates>.inner{
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 2rem;
  width: 2.6rem;
  height: 2.6rem;
  color: #fff;
  text-align: center;
  border: none;
  border-radius: 50%;
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
  box-shadow: 0 2px 6px rgba(245, 87, 108, 0.4);
  transition: all 0.3s ease;
  
  &:active{
    transform: scale(0.9);
    box-shadow: 0 1px 4px rgba(245, 87, 108, 0.3);
  }
}
.product-operates-item{
  display: inline-block;
  height: 2.6rem;
  line-height: 2.6rem;
  vertical-align: top;
  font-size: 1.2rem;
  margin: 0 0.6rem;
  font-weight: 500;
  color: #333;
}
</style>


