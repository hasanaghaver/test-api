(function ($) {
	
	"use strict";

	// Header Type = Fixed
  $(window).scroll(function() {
    var scroll = $(window).scrollTop();
    var box = $('.header-text').height();
    var header = $('header').height();

    if (scroll >= box - header) {
      $("header").addClass("background-header");
    } else {
      $("header").removeClass("background-header");
    }
  });


	$('.owl-banner').owlCarousel({
		items:1,
		loop:true,
		dots: true,
		nav: false,
		autoplay: true,
		margin:0,
		  responsive:{
			  0:{
				  items:1
			  },
			  600:{
				  items:1
			  },
			  1000:{
				  items:1
			  },
			  1600:{
				  items:1
			  }
		  }
	})
// API-dan datanı çəkirik və karuseli başladırıq
if ($('.owl-services').length) {
    fetch('http://localhost:5112/api/Tool') 
        .then(response => response.json())
        .then(data => {
            var container = $('.owl-services'); 
            var htmlContent = '';

            // C#-dan gələn datanı dövrə salıb HTML elementləri hazırlayırıq
            data.forEach(function (item) {
                htmlContent += `
                    <div class="item">
                        <h4>${item.subTitle}</h4>
                        <div class="icon">
                            <img src="assets/images/${item.image}" alt="${item.title}">
                        </div>
                        <p>${item.title}</p>
                    </div>
                `;
            });

            // HTML-in içinə dataları doldururuq
            container.html(htmlContent);

            // Karuseli bütün köhnə sazlamaları ilə birlikdə işə salırıq
            container.owlCarousel({
                items: 4,
                loop: true,
                dots: true,
                nav: false,
                autoplay: true,
                margin: 5,
                responsive: {
                    0: { items: 1 },
                    600: { items: 2 },
                    1000: { items: 3 },
                    1600: { items: 4 }
                }
            });
        })
        .catch(error => {
            console.error("API-dan data gələrkən xəta baş verdi:", error);
        });
}
    // $('.owl-services').owlCarousel({
    //     items:4,
    //     loop:true,
    //     dots: true,
    //     nav: false,
    //     autoplay: true,
    //     margin:5,
    //       responsive:{
    //           0:{
    //               items:1
    //           },
    //           600:{
    //               items:2
    //           },
    //           1000:{
    //               items:3
    //           },
    //           1600:{
    //               items:4
    //           }
    //       }
    // })

    $('.owl-portfolio').owlCarousel({
        items:4,
        loop:true,
        dots: true,
        nav: true,
        autoplay: true,
        margin:30,
          responsive:{
              0:{
                  items:1
              },
              700:{
                  items:2
              },
              1000:{
                  items:3
              },
              1600:{
                  items:4
              }
          }
    })

    

	// Menu Dropdown Toggle
  if($('.menu-trigger').length){
    $(".menu-trigger").on('click', function() { 
      $(this).toggleClass('active');
      $('.header-area .nav').slideToggle(200);
    });
  }


  // Menu elevator animation
  $('.scroll-to-section a[href*=\\#]:not([href=\\#])').on('click', function() {
    if (location.pathname.replace(/^\//,'') == this.pathname.replace(/^\//,'') && location.hostname == this.hostname) {
      var target = $(this.hash);
      target = target.length ? target : $('[name=' + this.hash.slice(1) +']');
      if (target.length) {
        var width = $(window).width();
        if(width < 991) {
          $('.menu-trigger').removeClass('active');
          $('.header-area .nav').slideUp(200);  
        }       
        $('html,body').animate({
          scrollTop: (target.offset().top) + 1
        }, 700);
        return false;
      }
    }
  });

  $(document).ready(function () {
      $(document).on("scroll", onScroll);
      
      //smoothscroll
      $('.scroll-to-section a[href^="#"]').on('click', function (e) {
          e.preventDefault();
          $(document).off("scroll");
          
          $('.scroll-to-section a').each(function () {
              $(this).removeClass('active');
          })
          $(this).addClass('active');
        
          var target = this.hash,
          menu = target;
          var target = $(this.hash);
          $('html, body').stop().animate({
              scrollTop: (target.offset().top) + 1
          }, 500, 'swing', function () {
              window.location.hash = target;
              $(document).on("scroll", onScroll);
          });
      });
  });

  function onScroll(event){
      var scrollPos = $(document).scrollTop();
      $('.nav a').each(function () {
          var currLink = $(this);
          var refElement = $(currLink.attr("href"));
          if (refElement.position().top <= scrollPos && refElement.position().top + refElement.height() > scrollPos) {
              $('.nav ul li a').removeClass("active");
              currLink.addClass("active");
          }
          else{
              currLink.removeClass("active");
          }
      });
  }



	// Page loading animation
	 $(window).on('load', function() {

        $('#js-preloader').addClass('loaded');

    });

	

	// Window Resize Mobile Menu Fix
  function mobileNav() {
    var width = $(window).width();
    $('.submenu').on('click', function() {
      if(width < 767) {
        $('.submenu ul').removeClass('active');
        $(this).find('ul').toggleClass('active');
      }
    });
  }

// Form göndəriləndə (Submit olunanda) işə düşəcək funksiya
$('#contact').on('submit', function (e) {
    e.preventDefault(); // Səhifənin yenilənməsinin qarşısını alırıq

    // ÇOX VACİB: Buradakı sol tərəfdəki adlar (name, iconName, description) 
    // tam olaraq sənin C#-dakı CreateToolDto obyektinin daxilindəki adlarla eyni olmalıdır!
    var toolData = {
        Subtitle: $('#tool-name').val(),
        Image: $('#tool-icon').val(),
        Title: $('#tool-desc').val()
    };

    // Düyməni müvəqqəti söndürürük
    var submitBtn = $('#form-submit');
    submitBtn.prop('disabled', true).text('Creating...');

    // API POST sorğusu
    fetch('http://localhost:5112/api/Tool', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json' // JSON göndərdiyimizi bildiririk
        },
        body: JSON.stringify(toolData) // Obyekti mətne çeviririk
    })
    .then(response => {
        if (response.ok) {
            alert('Yeni alət (Tool) uğurla bazaya əlavə edildi!');
            $('#form-submit').closest('form')[0].reset();
            return response.text();
            // Əgər karuselin dərhal yenilənməsini istəyirsənsə, bura location.reload(); yaza bilərsən
        } else {
            alert('Xəta baş verdi! DTO strukturunu və ya API portunu yoxlayın.');
        }
    })
    .catch(error => {
        console.error('Post xətası:', error);
        alert('Serverlə əlaqə qurulmadı!');
    })
    .finally(() => {
        // Düyməni yenidən aktiv edirik
        submitBtn.prop('disabled', false).text('Create Tool');
    });
});


})(window.jQuery);