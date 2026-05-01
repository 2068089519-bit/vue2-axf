<template>
  <div class="service-dialog" v-show="visible" @click.self="close">
    <div class="dialog-container" :class="{ 'slide-up': visible }">
      <div class="dialog-header">
        <div class="header-left">
          <div class="avatar">
            <span class="avatar-icon">🤖</span>
          </div>
          <div class="header-info">
            <span class="title">在线客服</span>
            <span class="status">在线</span>
          </div>
        </div>
        <div class="header-close" @click="close">×</div>
      </div>
      
      <div class="dialog-content" ref="chatContainer">
        <div class="message-list">
          <div 
            class="message-item" 
            :class="{'message-user': msg.type === 'user', 'message-service': msg.type === 'service'}"
            v-for="(msg, index) in messages" 
            :key="index"
          >
            <div class="message-avatar" v-if="msg.type === 'service'">
              <span class="avatar-icon-small">🤖</span>
            </div>
            <div class="message-content">
              <div class="message-bubble">
                <p class="message-text">{{msg.text}}</p>
              </div>
              <span class="message-time">{{msg.time}}</span>
            </div>
            <div class="message-avatar message-avatar-right" v-if="msg.type === 'user'">
              <span class="avatar-icon-small">👤</span>
            </div>
          </div>
        </div>
        <div class="typing-indicator" v-if="isTyping">
          <div class="typing-bubble">
            <span class="typing-dot"></span>
            <span class="typing-dot"></span>
            <span class="typing-dot"></span>
          </div>
        </div>
      </div>
      
      <div class="quick-actions">
        <span class="quick-btn" v-for="(btn, index) in quickActions" :key="index" @click="sendQuickMessage(btn)">
          {{btn}}
        </span>
      </div>
      
      <div class="dialog-footer">
        <div class="input-wrapper">
          <input 
            type="text" 
            class="message-input" 
            placeholder="请输入您的问题..." 
            v-model="inputText"
            @keyup.enter="sendMessage"
          />
        </div>
        <div class="send-btn" @click="sendMessage" :class="{'active': inputText.trim()}">
          发送
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'ServiceDialog',
  props: {
    visible: {
      type: Boolean,
      default: false
    }
  },
  data () {
    return {
      inputText: '',
      messages: [
        {
          type: 'service',
          text: '您好！欢迎来到爱蜂超市客服中心，请问有什么可以帮助您的吗？',
          time: this.formatTime(new Date())
        }
      ],
      quickActions: [
        '商品配送问题',
        '订单查询',
        '退换货服务',
        '会员积分',
        '其他问题'
      ],
      isTyping: false,
      serviceResponses: {
        '商品配送问题': '关于配送问题，我们的配送时间一般为30分钟内送达，如果超过时间请联系我们的配送热线400-888-8888，或者直接在订单页面联系配送员。请问还有其他问题吗？',
        '订单查询': '您可以在"我的订单"中查看所有订单状态。如果有订单异常，请提供订单号给我，我会帮您查询详细信息。',
        '退换货服务': '我们支持7天无理由退换货。申请退换货请在订单详情页点击"申请售后"按钮，我们会在24小时内处理您的申请。如有疑问，请详细描述您的问题。',
        '会员积分': '会员积分可以通过消费获得，每消费1元获得1积分。积分可以在积分商城兑换商品或抵扣现金。请问您想了解哪方面的积分问题？',
        '其他问题': '请问您还有其他问题吗？请详细描述您遇到的问题，我会尽力为您解答。',
        'default': '感谢您的咨询！如果您的问题没有得到解决，请详细描述您的问题，或者拨打我们的客服热线400-888-8888，我们会竭诚为您服务。'
      }
    }
  },
  watch: {
    visible (val) {
      if (val) {
        this.scrollToBottom()
      }
    }
  },
  methods: {
    formatTime (date) {
      const hours = date.getHours().toString().padStart(2, '0')
      const minutes = date.getMinutes().toString().padStart(2, '0')
      return `${hours}:${minutes}`
    },
    close () {
      this.$emit('update:visible', false)
    },
    sendQuickMessage (text) {
      this.inputText = text
      this.sendMessage()
    },
    sendMessage () {
      if (!this.inputText.trim()) return
      
      const userMessage = {
        type: 'user',
        text: this.inputText.trim(),
        time: this.formatTime(new Date())
      }
      this.messages.push(userMessage)
      this.inputText = ''
      
      this.$nextTick(() => {
        this.scrollToBottom()
      })
      
      this.isTyping = true
      
      setTimeout(() => {
        this.isTyping = false
        
        let responseText = this.serviceResponses[userMessage.text]
        if (!responseText) {
          if (userMessage.text.includes('配送') || userMessage.text.includes('快递') || userMessage.text.includes('送货')) {
            responseText = this.serviceResponses['商品配送问题']
          } else if (userMessage.text.includes('订单')) {
            responseText = this.serviceResponses['订单查询']
          } else if (userMessage.text.includes('退货') || userMessage.text.includes('换货') || userMessage.text.includes('退款')) {
            responseText = this.serviceResponses['退换货服务']
          } else if (userMessage.text.includes('积分') || userMessage.text.includes('会员')) {
            responseText = this.serviceResponses['会员积分']
          } else {
            responseText = this.serviceResponses['default']
          }
        }
        
        const serviceMessage = {
          type: 'service',
          text: responseText,
          time: this.formatTime(new Date())
        }
        this.messages.push(serviceMessage)
        
        this.$nextTick(() => {
          this.scrollToBottom()
        })
      }, 1000 + Math.random() * 1000)
    },
    scrollToBottom () {
      this.$nextTick(() => {
        const container = this.$refs.chatContainer
        if (container) {
          container.scrollTop = container.scrollHeight
        }
      })
    }
  }
}
</script>

<style lang="less" scoped>
.service-dialog {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  z-index: 1000;
  display: flex;
  align-items: flex-end;
  justify-content: center;
}

.dialog-container {
  width: 100%;
  max-width: 750px;
  height: 85vh;
  background: #f8f9fa;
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
  padding: 1rem 1.5rem;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 1.5rem 1.5rem 0 0;
  flex-shrink: 0;
}

.header-left {
  display: flex;
  align-items: center;
}

.avatar {
  width: 3.5rem;
  height: 3.5rem;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 1rem;
}

.avatar-icon {
  font-size: 2rem;
}

.avatar-icon-small {
  font-size: 1.2rem;
}

.header-info {
  display: flex;
  flex-direction: column;
}

.title {
  color: #fff;
  font-size: 1.4rem;
  font-weight: 600;
}

.status {
  color: rgba(255, 255, 255, 0.8);
  font-size: 1rem;
  display: flex;
  align-items: center;
  
  &:before {
    content: '';
    width: 0.6rem;
    height: 0.6rem;
    background: #4cd964;
    border-radius: 50%;
    margin-right: 0.4rem;
  }
}

.header-close {
  width: 2.5rem;
  height: 2.5rem;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: 2rem;
  cursor: pointer;
  transition: all 0.3s ease;
  
  &:active {
    background: rgba(255, 255, 255, 0.3);
    transform: scale(0.95);
  }
}

.dialog-content {
  flex: 1;
  overflow-y: auto;
  padding: 1rem;
  background: linear-gradient(180deg, #f0f2f5 0%, #e8ebf0 100%);
}

.message-list {
  display: flex;
  flex-direction: column;
}

.message-item {
  display: flex;
  margin-bottom: 1rem;
}

.message-avatar {
  width: 2.8rem;
  height: 2.8rem;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  box-shadow: 0 2px 8px rgba(102, 126, 234, 0.3);
}

.message-avatar-right {
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
  box-shadow: 0 2px 8px rgba(245, 87, 108, 0.3);
}

.message-content {
  max-width: 70%;
  margin: 0 0.8rem;
}

.message-bubble {
  padding: 0.8rem 1.2rem;
  border-radius: 1rem;
  word-break: break-word;
}

.message-text {
  font-size: 1.3rem;
  line-height: 1.6;
  color: #333;
}

.message-time {
  font-size: 1rem;
  color: #999;
  margin-top: 0.4rem;
  display: block;
}

.message-service {
  .message-bubble {
    background: #fff;
    border-top-left-radius: 0.3rem;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  }
}

.message-user {
  flex-direction: row-reverse;
  
  .message-content {
    text-align: right;
  }
  
  .message-bubble {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    border-top-right-radius: 0.3rem;
  }
  
  .message-text {
    color: #fff;
  }
}

.typing-indicator {
  display: flex;
  margin-bottom: 1rem;
}

.typing-bubble {
  background: #fff;
  padding: 0.8rem 1.2rem;
  border-radius: 1rem;
  border-top-left-radius: 0.3rem;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  display: flex;
  align-items: center;
  margin-left: 3.6rem;
}

.typing-dot {
  width: 0.6rem;
  height: 0.6rem;
  background: #667eea;
  border-radius: 50%;
  margin: 0 0.2rem;
  animation: typing 1.4s infinite ease-in-out;
}

.typing-dot:nth-child(1) {
  animation-delay: 0s;
}

.typing-dot:nth-child(2) {
  animation-delay: 0.2s;
}

.typing-dot:nth-child(3) {
  animation-delay: 0.4s;
}

@keyframes typing {
  0%, 60%, 100% {
    transform: translateY(0);
    opacity: 0.4;
  }
  30% {
    transform: translateY(-0.4rem);
    opacity: 1;
  }
}

.quick-actions {
  display: flex;
  flex-wrap: wrap;
  padding: 0.8rem 1rem;
  background: #fff;
  border-top: 1px solid #f0f0f0;
  flex-shrink: 0;
}

.quick-btn {
  padding: 0.6rem 1.2rem;
  margin: 0.3rem;
  background: linear-gradient(135deg, rgba(102, 126, 234, 0.1) 0%, rgba(118, 75, 162, 0.1) 100%);
  border: 1px solid rgba(102, 126, 234, 0.3);
  border-radius: 1.5rem;
  font-size: 1.1rem;
  color: #667eea;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
  
  &:active {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: #fff;
    transform: scale(0.95);
  }
}

.dialog-footer {
  display: flex;
  align-items: center;
  padding: 0.8rem 1rem;
  background: #fff;
  border-top: 1px solid #f0f0f0;
  flex-shrink: 0;
}

.input-wrapper {
  flex: 1;
  margin-right: 0.8rem;
}

.message-input {
  width: 100%;
  height: 3.6rem;
  padding: 0 1.2rem;
  border: 1px solid #e0e0e0;
  border-radius: 1.8rem;
  font-size: 1.3rem;
  outline: none;
  transition: all 0.3s ease;
  box-sizing: border-box;
  
  &:focus {
    border-color: #667eea;
    box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
  }
  
  &::placeholder {
    color: #bbb;
  }
}

.send-btn {
  width: 6rem;
  height: 3.6rem;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #ccc;
  border-radius: 1.8rem;
  color: #999;
  font-size: 1.3rem;
  font-weight: 600;
  transition: all 0.3s ease;
  cursor: not-allowed;
  
  &.active {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: #fff;
    cursor: pointer;
    box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
    
    &:active {
      transform: scale(0.95);
      box-shadow: 0 2px 6px rgba(102, 126, 234, 0.3);
    }
  }
}
</style>
