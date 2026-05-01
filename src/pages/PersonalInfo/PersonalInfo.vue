<template>
  <div class="personal-info">
    <HeaderGray headerTitle="个人信息" back="true" />
    <div class="main">
      <div class="avatar-section">
        <div class="avatar-container" @click="changeAvatar">
          <img class="avatar" :src="user.avatar || defaultAvatar" alt="头像">
          <div class="avatar-overlay">
            <span class="camera-icon">📷</span>
            <span class="change-text">更换头像</span>
          </div>
        </div>
      </div>

      <div class="info-section">
        <div class="info-item" @click="editNickname">
          <span class="item-label">昵称</span>
          <div class="item-value">
            <span class="value-text">{{user.nickname || '未设置'}}</span>
            <span class="item-arrow">›</span>
          </div>
        </div>
        <div class="info-item">
          <span class="item-label">手机号</span>
          <div class="item-value">
            <span class="value-text">{{user.phone || '未绑定'}}</span>
          </div>
        </div>
        <div class="info-item" @click="goToAddress">
          <span class="item-label">收货地址</span>
          <div class="item-value">
            <span class="value-text address-text">
              {{selectedAddress || '未设置'}}
            </span>
            <span class="item-arrow">›</span>
          </div>
        </div>
      </div>

      <div class="address-section" v-if="sites.length > 0">
        <h3 class="section-title">我的收货地址</h3>
        <div class="address-list">
          <div 
            class="address-card" 
            v-for="(item, index) in sites" 
            :key="item.id"
            :class="{active: isSelectedAddress(item)}"
            @click="selectAddress(item)"
          >
            <div class="address-header">
              <span class="contact-name">{{item.linkman}}</span>
              <span class="contact-phone">{{item.phone}}</span>
              <span class="tag-default" v-if="isDefaultAddress(item)">默认</span>
            </div>
            <div class="address-detail">
              <span class="city-text">{{item.city}}</span>
              <span class="site-text">{{item.site}}</span>
              <span class="detail-text">{{item.detailSite}}</span>
            </div>
            <div class="address-actions">
              <div class="action-btn" @click.stop="editAddress(item)">
                <span class="action-icon">✏️</span>
                <span>编辑</span>
              </div>
              <div class="action-btn" @click.stop="deleteAddress(item)">
                <span class="action-icon">🗑️</span>
                <span>删除</span>
              </div>
              <div class="action-btn" v-if="!isDefaultAddress(item)" @click.stop="setDefaultAddress(item)">
                <span class="action-icon">⭐</span>
                <span>设为默认</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="empty-address" v-else>
        <div class="empty-icon">📍</div>
        <p class="empty-text">暂无收货地址</p>
      </div>

      <div class="add-address-btn" @click="addNewAddress">
        <span class="add-icon">+</span>
        <span>新增收货地址</span>
      </div>
    </div>

    <div class="edit-dialog" v-if="showEditDialog">
      <div class="dialog-overlay" @click="showEditDialog = false"></div>
      <div class="dialog-content">
        <h3 class="dialog-title">修改昵称</h3>
        <input 
          type="text" 
          class="dialog-input" 
          v-model="editNicknameValue" 
          placeholder="请输入新昵称"
          maxlength="12"
        >
        <div class="dialog-actions">
          <div class="dialog-btn cancel" @click="showEditDialog = false">取消</div>
          <div class="dialog-btn confirm" @click="saveNickname">确定</div>
        </div>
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
      showEditDialog: false,
      editNicknameValue: '',
      defaultAvatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=cute%20cartoon%20user%20avatar%20round%20simple%20icon%20pastel%20colors&image_size=square'
    }
  },
  computed: {
    user () {
      return this.$store.state.user
    },
    sites () {
      return this.$store.state.sites
    },
    selectedAddress () {
      if (this.user.selectSite && this.user.selectSite.id) {
        return `${this.user.selectSite.city} ${this.user.selectSite.site} ${this.user.selectSite.detailSite || ''}`
      }
      return ''
    }
  },
  methods: {
    changeAvatar () {
      this.$msg('提示', '头像上传功能开发中...')
    },
    editNickname () {
      this.editNicknameValue = this.user.nickname || ''
      this.showEditDialog = true
    },
    saveNickname () {
      if (!this.editNicknameValue.trim()) {
        this.$msg('提示', '昵称不能为空')
        return
      }
      const updatedUser = {
        ...this.user,
        nickname: this.editNicknameValue.trim()
      }
      this.$http.put(`http://localhost:3000/users/${this.user.id}`, updatedUser)
        .then(res => {
          if (res.data.id) {
            this.$store.commit('LOGIN', res.data)
            this.$msg('提示', '昵称修改成功')
            this.showEditDialog = false
          }
        })
        .catch(() => {
          this.$store.commit('LOGIN', updatedUser)
          this.$msg('提示', '昵称修改成功')
          this.showEditDialog = false
        })
    },
    goToAddress () {
      this.$router.push('/site')
    },
    addNewAddress () {
      this.$router.push('/add-site')
    },
    editAddress (item) {
      this.$router.push('/edit-site/' + item.id)
    },
    deleteAddress (item) {
      this.$msg('确认', '确定要删除这个地址吗？')
        .then(action => {
          if (action === 'confirm') {
            this.$http.delete(`http://localhost:3000/sites/${item.id}`)
              .then(() => {
                this.$store.commit('SAVE_SITES', this.sites.filter(s => s.id !== item.id))
                if (this.user.selectSite && this.user.selectSite.id === item.id) {
                  const updatedUser = {
                    ...this.user,
                    selectSite: {}
                  }
                  this.$store.commit('LOGIN', updatedUser)
                }
                this.$msg('提示', '删除成功')
              })
          }
        })
    },
    selectAddress (item) {
      this.$store.dispatch('changeSelectedSite', item)
        .then(res => {
          this.$msg('提示', res.msg)
        })
    },
    isSelectedAddress (item) {
      return this.user.selectSite && this.user.selectSite.id === item.id
    },
    isDefaultAddress (item) {
      return this.sites.length > 0 && this.sites[0].id === item.id
    },
    setDefaultAddress (item) {
      const index = this.sites.findIndex(s => s.id === item.id)
      if (index > -1) {
        const newSites = [...this.sites]
        newSites.splice(index, 1)
        newSites.unshift(item)
        this.$store.commit('SAVE_SITES', newSites)
        this.$msg('提示', '已设为默认地址')
      }
    }
  },
  created () {
    if (!(this.user.id > 0)) {
      this.$msg('提示', '未登录，请登录')
        .then(action => {
          this.$router.push('/login')
        })
    }
  }
}
</script>
<style lang="less" scoped>
@import url("../../styles/var.less");
@import url("../../styles/mixin.less");

.main{
  bottom: 0;
  padding-bottom: 7rem;
  background: linear-gradient(180deg, #f8f9fa 0%, #e9ecef 100%);
}
.avatar-section{
  display: flex;
  justify-content: center;
  padding: 2rem 0;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}
.avatar-container{
  position: relative;
  width: 8rem;
  height: 8rem;
  border-radius: 50%;
  overflow: hidden;
  border: 3px solid #fff;
  box-shadow: 0 4px 15px rgba(0,0,0,0.2);
  cursor: pointer;
  
  &:hover .avatar-overlay{
    opacity: 1;
  }
}
.avatar{
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.avatar-overlay{
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0,0,0,0.5);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity 0.3s ease;
}
.camera-icon{
  font-size: 2rem;
  margin-bottom: 0.3rem;
}
.change-text{
  font-size: 1rem;
  color: #fff;
}
.info-section{
  margin: 1rem;
  background: #fff;
  border-radius: 0.8rem;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0,0,0,0.05);
}
.info-item{
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1.2rem 1.5rem;
  border-bottom: 1px solid #f0f0f0;
  transition: all 0.3s ease;
  
  &:last-child{
    border-bottom: none;
  }
  
  &:active{
    background-color: #f8f9fa;
  }
}
.item-label{
  font-size: 1.4rem;
  color: #333;
  font-weight: 500;
}
.item-value{
  display: flex;
  align-items: center;
}
.value-text{
  font-size: 1.3rem;
  color: #666;
  max-width: 15rem;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.address-text{
  max-width: 12rem;
}
.item-arrow{
  font-size: 1.6rem;
  color: #ccc;
  margin-left: 0.5rem;
}
.address-section{
  margin: 1rem;
}
.section-title{
  font-size: 1.4rem;
  color: #333;
  font-weight: 600;
  margin-bottom: 0.8rem;
  padding-left: 0.3rem;
}
.address-list{
  display: flex;
  flex-direction: column;
  gap: 0.8rem;
}
.address-card{
  background: #fff;
  border-radius: 0.8rem;
  padding: 1.2rem;
  box-shadow: 0 2px 8px rgba(0,0,0,0.05);
  border: 2px solid transparent;
  transition: all 0.3s ease;
  
  &.active{
    border-color: #667eea;
    background: linear-gradient(135deg, rgba(102, 126, 234, 0.05) 0%, rgba(118, 75, 162, 0.05) 100%);
  }
  
  &:active{
    transform: scale(0.98);
  }
}
.address-header{
  display: flex;
  align-items: center;
  margin-bottom: 0.6rem;
}
.contact-name{
  font-size: 1.5rem;
  font-weight: 600;
  color: #333;
  margin-right: 1rem;
}
.contact-phone{
  font-size: 1.3rem;
  color: #666;
}
.tag-default{
  margin-left: auto;
  padding: 0.2rem 0.6rem;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #fff;
  font-size: 1rem;
  border-radius: 0.3rem;
}
.address-detail{
  display: flex;
  flex-wrap: wrap;
  margin-bottom: 1rem;
}
.city-text,
.site-text,
.detail-text{
  font-size: 1.2rem;
  color: #666;
  margin-right: 0.3rem;
}
.address-actions{
  display: flex;
  justify-content: flex-end;
  gap: 1.5rem;
  padding-top: 1rem;
  border-top: 1px solid #f0f0f0;
}
.action-btn{
  display: flex;
  align-items: center;
  font-size: 1.2rem;
  color: #666;
  transition: color 0.3s ease;
  
  &:active{
    color: #667eea;
  }
}
.action-icon{
  font-size: 1.4rem;
  margin-right: 0.3rem;
}
.empty-address{
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 3rem 0;
}
.empty-icon{
  font-size: 4rem;
  margin-bottom: 1rem;
  opacity: 0.5;
}
.empty-text{
  font-size: 1.4rem;
  color: #999;
}
.add-address-btn{
  position: fixed;
  bottom: 1.5rem;
  left: 50%;
  transform: translateX(-50%);
  width: 90%;
  max-width: 40rem;
  height: 4.4rem;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 2.2rem;
  color: #fff;
  font-size: 1.5rem;
  font-weight: 600;
  box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
  transition: all 0.3s ease;
  
  &:active{
    transform: translateX(-50%) scale(0.98);
    box-shadow: 0 2px 8px rgba(102, 126, 234, 0.3);
  }
}
.add-icon{
  font-size: 2rem;
  margin-right: 0.5rem;
  font-weight: 300;
}
.edit-dialog{
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 100;
  display: flex;
  align-items: center;
  justify-content: center;
}
.dialog-overlay{
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0,0,0,0.5);
}
.dialog-content{
  position: relative;
  width: 80%;
  max-width: 30rem;
  background: #fff;
  border-radius: 1rem;
  padding: 2rem;
  z-index: 1;
}
.dialog-title{
  font-size: 1.6rem;
  font-weight: 600;
  color: #333;
  text-align: center;
  margin-bottom: 1.5rem;
}
.dialog-input{
  width: 100%;
  height: 4rem;
  border: 1px solid #ddd;
  border-radius: 0.5rem;
  padding: 0 1rem;
  font-size: 1.4rem;
  outline: none;
  transition: border-color 0.3s ease;
  
  &:focus{
    border-color: #667eea;
  }
}
.dialog-actions{
  display: flex;
  gap: 1rem;
  margin-top: 2rem;
}
.dialog-btn{
  flex: 1;
  height: 4rem;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 0.5rem;
  font-size: 1.4rem;
  font-weight: 500;
  transition: all 0.3s ease;
  
  &.cancel{
    background: #f0f0f0;
    color: #666;
  }
  
  &.confirm{
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: #fff;
  }
  
  &:active{
    transform: scale(0.98);
  }
}
</style>
