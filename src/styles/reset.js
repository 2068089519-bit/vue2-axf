window.onload = window.onresize = function () {
  var windowW = document.body.clientWidth
  var maxWidth = 750
  var designWidth = 320
  
  if (windowW > maxWidth) {
    windowW = maxWidth
  }
  
  var htmlPx = windowW / designWidth * 10

  document.getElementsByTagName('html')[0].style.fontSize = htmlPx + 'px'
}