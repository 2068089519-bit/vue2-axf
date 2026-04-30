<template>
  <header>
    <div class="header-content">
      <img class="logo" :src="logoImg" alt="爱蜂logo">
      <span>爱蜂</span>
    </div>
    <div class="search-container">
      <input 
        type="text" 
        class="search-input" 
        placeholder="搜索商品" 
        v-model="searchText"
        @keyup.enter="handleSearch"
        @input="handleInputChange"
      >
      <div class="search-btn" @click="handleSearch">
        <img :src="searchIcon" alt="搜索">
      </div>
    </div>
  </header>
</template>
<script>
import logoImg from '@/assets/logo.png'
import searchIcon from './images/serach.png'
export default {
  data () {
    return {
      logoImg,
      searchIcon,
      searchText: ''
    }
  },
  methods: {
    handleSearch () {
      if (this.searchText.trim()) {
        this.$emit('search', this.searchText.trim())
      }
    },
    handleInputChange () {
      if (this.searchText.trim()) {
        this.$emit('search-input', this.searchText.trim())
      }
    }
  }
}
</script>
<style lang="less" scoped>
@import url("../../styles/var.less");
@import url("../../styles/mixin.less");

header{
  position: fixed;
  top: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 100%;
  max-width: 750px;
  height: 4.5rem;
  z-index: 3;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  padding: 0 1rem;
  box-sizing: border-box;
  box-shadow: 0 2px 10px rgba(102, 126, 234, 0.3);
}
.header-content{
  display: flex;
  align-items: center;
  margin-right: 1rem;
  flex-shrink: 0;
  
  .logo{
    width: 2.5rem;
    height: 2.5rem;
    margin-right: 0.6rem;
    border-radius: 0.4rem;
  }
  
  span{
    font-weight: 700;
    font-size: 1.6rem;
    color: #fff;
    &:after{
      content: "▼";
      font-size: 1rem;
      margin-left: 0.3rem;
      color: rgba(255,255,255,0.8);
    }
  }
}
.search-container{
  flex: 1;
  display: flex;
  align-items: center;
  background-color: rgba(255,255,255,0.95);
  border-radius: 2rem;
  height: 2.8rem;
  padding: 0 0.5rem 0 1rem;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}
.search-input{
  flex: 1;
  border: none;
  outline: none;
  background: transparent;
  font-size: 1.2rem;
  color: #333;
  &::placeholder{
    color: #999;
  }
}
.search-btn{
  .extend-click();
  width: 2.5rem;
  height: 2.5rem;
  border-radius: 50%;
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.3s ease;
  user-select: none;
  
  &:hover{
    transform: scale(1.05);
    box-shadow: 0 4px 12px rgba(245, 87, 108, 0.4);
  }
  
  &:active{
    transform: scale(0.95);
  }
  
  img{
    width: 1.4rem;
    height: 1.4rem;
    filter: brightness(0) invert(1);
  }
}
</style>
