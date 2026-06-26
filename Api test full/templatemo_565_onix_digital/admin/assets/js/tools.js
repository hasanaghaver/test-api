document.addEventListener("DOMContentLoaded", () => {
    // 1. Sayfa yüklenince tabloları API'den çek
    getTools();
    
    // 2. ÇÖZÜM: Çerezleri kontrol et. "deleteSuccess" çerezi var mı?
    if (getCookie('deleteSuccess') === 'true') {
        // Çerez varsa şık yeşil mesajımızı ekranda patlatıyoruz
        showToast('Araç başarıyla silindi!', 'success');
        
        // Mesajı gösterdikten sonra çerezi hemen siliyoruz (Süresini geçmişe alarak)
        eraseCookie('deleteSuccess');
    }
});

// --- SAF JAVASCRIPT COOKIE (ÇEREZ) YAZMA-OKUMA FONKSİYONLARI ---
function setCookie(name, value, days = 1) {
    let expires = "";
    if (days) {
        let date = new Date();
        date.setTime(date.getTime() + (days * 24 * 60 * 60 * 1000));
        expires = "; expires=" + date.toUTCString();
    }
    document.cookie = name + "=" + (value || "") + expires + "; path=/";
}

function getCookie(name) {
    let nameEQ = name + "=";
    let ca = document.cookie.split(';');
    for (let i = 0; i < ca.length; i++) {
        let c = ca[i];
        while (c.charAt(0) == ' ') c = c.substring(1, c.length);
        if (c.indexOf(nameEQ) == 0) return c.substring(nameEQ.length, c.length);
    }
    return null;
}

function eraseCookie(name) {   
    document.cookie = name + '=; Path=/; Expires=Thu, 01 Jan 1970 00:00:01 GMT;';
}

// --- CUSTOM MESAJ KUTUSU (TOAST) FONKSİYONU ---
function showToast(message, type = 'success') {
    const container = document.getElementById('custom-toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.style.cssText = `
        background: ${type === 'success' ? '#28a745' : '#dc3545'};
        color: white;
        padding: 15px 25px;
        margin-bottom: 10px;
        border-radius: 4px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        font-weight: 500;
        min-width: 250px;
        opacity: 0;
        transform: translateY(-20px);
        transition: all 0.4s ease;
    `;
    toast.innerText = message;
    container.appendChild(toast);
    
    setTimeout(() => {
        toast.style.opacity = '1';
        toast.style.transform = 'translateY(0)';
    }, 10);
    
    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateY(-20px)';
        setTimeout(() => toast.remove(), 400);
    }, 3000);
}

function getTools() {
    fetch('http://localhost:5112/api/Tool')
        .then(response => response.json())
        .then(data => {
            const tableBody = document.getElementById('tools-table-body');
            tableBody.innerHTML = '';
            var count = 1;
            
            data.forEach(tool => {
                const row = `
                    <tr>
                        <td>${count}</td>
                        <td class="py-1">
                           <img src="../../../assets/images/${tool.image}" alt="image"/>
                        </td>
                        <td>${tool.subTitle}</td>
                        <td>${tool.title}</td>
                        <td>
                            <button onclick="showDetail(${tool.id})" class="btn btn-outline-info">Detail</button>
                            <a class="btn btn-outline-warning" href="update-tool.html?id=${tool.id}">Update</a>
                            <button onclick="deleteTool(${tool.id})" class="btn btn-outline-danger">Delete</button>
                        </td>
                    </tr>
                `;
                tableBody.insertAdjacentHTML('beforeend', row);
                count++;
            });
        })
        .catch(error => console.error('Veri çekilirken hata oluştu:', error));
}

// --- DETAIL FONKSİYONUN ---
function showDetail(id) {
    fetch(`http://localhost:5112/api/Tool/${id}`)
        .then(response => {
            if (!response.ok) throw new Error("Detay getirilemedi");
            return response.json();
        })
        .then(tool => {
            document.getElementById('tool-detail-name').innerText = tool.title || 'Başlık Yok';
            document.getElementById('tool-detail-subtitle').innerText = tool.subTitle || 'Alt Başlık Yok';
            document.getElementById('tool-detail-image').src = `../../../assets/images/${tool.image}`;

            var myModal = new bootstrap.Modal(document.getElementById('detailModal'));
            myModal.show();
        })
        .catch(error => {
            console.error('Hata:', error);
            showToast('Detay bilgisi yüklenirken bir hata oluştu!', 'error');
        });
}   

// --- SİLERKEN 2 KEZ RELOAD YAPMAYAN GÜVENLİ MANTIK ---
function deleteTool(id) {
    const confirmBox = document.getElementById('custom-confirm-box');
    const yesBtn = document.getElementById('confirm-yes-btn');
    const noBtn = document.getElementById('confirm-no-btn');

    confirmBox.style.display = 'flex';

    yesBtn.onclick = function(e) {
        // ÇÖZÜM 1: F12 kapalıyken tarayıcının hızlanıp formu fırlatmasını kesin engelle
        if (e) {
            e.preventDefault();
            e.stopPropagation();
        }

        confirmBox.style.display = 'none';

        fetch(`http://localhost:5112/api/Tool?id=${id}`, {
            method: 'DELETE'
        })
        .then(response => {
            if (response.ok) {
                // Çerezi yazıyoruz
                setCookie('deleteSuccess', 'true', 1);
                
                // ÇÖZÜM 2: Tarayıcıya fetch işlemini tamamen bitirmesi için 100ms nefes alma süresi veriyoruz.
                // Bu sayede F12 kapalı olsa bile asla çift reload (2 defa yenileme) yapamaz!
                setTimeout(() => {
                    window.location.reload();
                }, 100);

            } else {
                showToast('Silme işlemi başarısız oldu: ' + response.statusText, 'error');
            }
        })
        .catch(error => {
            console.error('Hata:', error);
            showToast('API bağlantısı kurulurken hata oluştu.', 'error');
        });
    };

    noBtn.onclick = function(e) {
        if (e) {
            e.preventDefault();
            e.stopPropagation();
        }
        confirmBox.style.display = 'none';
    };
}