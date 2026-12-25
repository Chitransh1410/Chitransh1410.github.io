// Background choice: add ?bg=1 to ?bg=4 to the address to try one.
(function(){var m=/[?&]bg=([1-4])/.exec(location.search);m=m&&m[1];try{if(m){sessionStorage.setItem('portfolio-bg',m)}else{m=sessionStorage.getItem('portfolio-bg')}}catch(e){}if(m&&m!=='1'){document.documentElement.className='bg'+m}})();
