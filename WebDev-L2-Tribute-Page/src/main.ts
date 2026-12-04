import './styles.css';
const progress=document.querySelector('#progress');
function updateProgress(){const max=document.documentElement.scrollHeight-window.innerHeight;progress.style.width=(max>0?Math.min(100,window.scrollY/max*100):0)+'%';}
window.addEventListener('scroll',updateProgress,{passive:true});updateProgress();
