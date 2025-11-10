document.addEventListener('DOMContentLoaded', function(){
  setTimeout(() => {
    const intro = document.getElementById('intro');
    const main = document.getElementById('main');
    if(intro && main){
      intro.style.transition = 'opacity 0.35s ease';
      intro.style.opacity = '0';
      setTimeout(()=>{
        intro.style.display = 'none';
        main.style.display = 'block';
        setTimeout(()=> main.style.opacity = '1', 20);
      }, 350);
    }
  }, 900);
});