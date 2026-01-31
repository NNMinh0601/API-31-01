// Biến lưu trữ danh sách sản phẩm gốc
let allProducts = [];
// Biến lưu trữ danh sách sản phẩm đã lọc (sau khi tìm kiếm)
let filteredProducts = [];
// Biến phân trang
let currentPage = 1;
let itemsPerPage = 10;
// Biến sắp xếp
let currentSortField = null;
let currentSortOrder = null;

// Hàm getAll để lấy tất cả sản phẩm từ API
async function getAll() {
    const API_URL = 'https://api.escuelajs.co/api/v1/products';
    const loadingElement = document.getElementById('loading');
    const errorElement = document.getElementById('error');
    const productsBody = document.getElementById('productsBody');
    
    try {
        // Hiển thị loading
        loadingElement.style.display = 'block';
        errorElement.style.display = 'none';
        productsBody.innerHTML = '';
        
        // Gọi API
        const response = await fetch(API_URL);
        
        // Kiểm tra response
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        // Parse JSON
        const products = await response.json();
        
        // Lưu trữ danh sách sản phẩm gốc
        allProducts = products;
        filteredProducts = products;
        
        // Ẩn loading
        loadingElement.style.display = 'none';
        
        // Reset về trang 1 và hiển thị dữ liệu
        currentPage = 1;
        currentSortField = null;
        currentSortOrder = null;
        updateSortButtons();
        displayProducts();
        
    } catch (error) {
        // Xử lý lỗi
        loadingElement.style.display = 'none';
        errorElement.style.display = 'block';
        errorElement.textContent = `Lỗi: ${error.message}`;
        console.error('Error fetching products:', error);
    }
}

// Hàm hiển thị danh sách sản phẩm với phân trang
function displayProducts() {
    const productsBody = document.getElementById('productsBody');
    productsBody.innerHTML = '';
    
    // Tính toán số trang
    const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);
    
    // Đảm bảo currentPage không vượt quá totalPages
    if (currentPage > totalPages && totalPages > 0) {
        currentPage = totalPages;
    }
    
    // Tính toán chỉ số bắt đầu và kết thúc
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const productsToShow = filteredProducts.slice(startIndex, endIndex);
    
    if (productsToShow && productsToShow.length > 0) {
        productsToShow.forEach(product => {
            const row = createProductRow(product);
            productsBody.appendChild(row);
        });
    } else {
        productsBody.innerHTML = '<tr><td colspan="6" style="text-align: center;">Không tìm thấy sản phẩm nào</td></tr>';
    }
    
    // Hiển thị phân trang
    renderPagination(totalPages);
}

// Hàm tìm kiếm sản phẩm theo title
function filterProducts(searchTerm) {
    if (!searchTerm || searchTerm.trim() === '') {
        // Nếu không có từ khóa tìm kiếm, hiển thị tất cả
        filteredProducts = [...allProducts];
    } else {
        // Chuyển đổi searchTerm và title thành chữ thường để tìm kiếm không phân biệt hoa thường
        const lowerSearchTerm = searchTerm.toLowerCase().trim();
        
        // Lọc sản phẩm theo title
        filteredProducts = allProducts.filter(product => {
            const productTitle = product.title ? product.title.toLowerCase() : '';
            return productTitle.includes(lowerSearchTerm);
        });
    }
    
    // Áp dụng sắp xếp nếu có
    if (currentSortField && currentSortOrder) {
        applySort(currentSortField, currentSortOrder);
    }
    
    // Reset về trang 1 khi tìm kiếm
    currentPage = 1;
    
    // Hiển thị kết quả đã lọc với phân trang
    displayProducts();
}

// Hàm sắp xếp sản phẩm
function sortProducts(field, order) {
    currentSortField = field;
    currentSortOrder = order;
    
    applySort(field, order);
    updateSortButtons();
    
    // Reset về trang 1 khi sắp xếp
    currentPage = 1;
    
    // Hiển thị lại dữ liệu
    displayProducts();
}

// Hàm áp dụng sắp xếp
function applySort(field, order) {
    filteredProducts.sort((a, b) => {
        let valueA, valueB;
        
        if (field === 'price') {
            valueA = a.price || 0;
            valueB = b.price || 0;
        } else if (field === 'title') {
            valueA = (a.title || '').toLowerCase();
            valueB = (b.title || '').toLowerCase();
        } else {
            return 0;
        }
        
        if (order === 'asc') {
            if (field === 'price') {
                return valueA - valueB;
            } else {
                return valueA.localeCompare(valueB);
            }
        } else {
            if (field === 'price') {
                return valueB - valueA;
            } else {
                return valueB.localeCompare(valueA);
            }
        }
    });
}

// Hàm cập nhật trạng thái các nút sắp xếp
function updateSortButtons() {
    // Reset tất cả các nút
    document.querySelectorAll('.sort-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    // Highlight nút đang active
    if (currentSortField && currentSortOrder) {
        const activeButtonId = `sort${currentSortField.charAt(0).toUpperCase() + currentSortField.slice(1)}${currentSortOrder === 'asc' ? 'Asc' : 'Desc'}`;
        const activeButton = document.getElementById(activeButtonId);
        if (activeButton) {
            activeButton.classList.add('active');
        }
    }
}

// Hàm render phân trang
function renderPagination(totalPages) {
    const paginationContainer = document.getElementById('paginationContainer');
    
    if (totalPages <= 1) {
        paginationContainer.innerHTML = '';
        return;
    }
    
    let paginationHTML = '<div class="pagination-info">';
    const startIndex = (currentPage - 1) * itemsPerPage + 1;
    const endIndex = Math.min(currentPage * itemsPerPage, filteredProducts.length);
    paginationHTML += `Hiển thị ${startIndex}-${endIndex} trong tổng số ${filteredProducts.length} sản phẩm`;
    paginationHTML += '</div>';
    
    paginationHTML += '<div class="pagination-buttons">';
    
    // Nút Previous
    if (currentPage > 1) {
        paginationHTML += `<button class="pagination-btn" onclick="goToPage(${currentPage - 1})">‹ Trước</button>`;
    } else {
        paginationHTML += `<button class="pagination-btn disabled" disabled>‹ Trước</button>`;
    }
    
    // Hiển thị số trang
    let startPage = Math.max(1, currentPage - 2);
    let endPage = Math.min(totalPages, currentPage + 2);
    
    // Điều chỉnh để luôn hiển thị 5 số trang nếu có thể
    if (endPage - startPage < 4) {
        if (startPage === 1) {
            endPage = Math.min(5, totalPages);
        } else if (endPage === totalPages) {
            startPage = Math.max(1, totalPages - 4);
        }
    }
    
    // Nút trang đầu
    if (startPage > 1) {
        paginationHTML += `<button class="pagination-btn" onclick="goToPage(1)">1</button>`;
        if (startPage > 2) {
            paginationHTML += `<span class="pagination-ellipsis">...</span>`;
        }
    }
    
    // Các nút trang
    for (let i = startPage; i <= endPage; i++) {
        if (i === currentPage) {
            paginationHTML += `<button class="pagination-btn active">${i}</button>`;
        } else {
            paginationHTML += `<button class="pagination-btn" onclick="goToPage(${i})">${i}</button>`;
        }
    }
    
    // Nút trang cuối
    if (endPage < totalPages) {
        if (endPage < totalPages - 1) {
            paginationHTML += `<span class="pagination-ellipsis">...</span>`;
        }
        paginationHTML += `<button class="pagination-btn" onclick="goToPage(${totalPages})">${totalPages}</button>`;
    }
    
    // Nút Next
    if (currentPage < totalPages) {
        paginationHTML += `<button class="pagination-btn" onclick="goToPage(${currentPage + 1})">Sau ›</button>`;
    } else {
        paginationHTML += `<button class="pagination-btn disabled" disabled>Sau ›</button>`;
    }
    
    paginationHTML += '</div>';
    
    paginationContainer.innerHTML = paginationHTML;
}

// Hàm chuyển đến trang cụ thể
function goToPage(page) {
    const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);
    if (page >= 1 && page <= totalPages) {
        currentPage = page;
        displayProducts();
        // Scroll lên đầu bảng
        document.getElementById('productsTable').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
}

// Hàm tạo một dòng sản phẩm trong bảng
function createProductRow(product) {
    const row = document.createElement('tr');
    
    // ID
    const idCell = document.createElement('td');
    idCell.textContent = product.id;
    row.appendChild(idCell);
    
    // Hình ảnh - hiển thị tất cả hình ảnh
    const imagesCell = document.createElement('td');
    imagesCell.className = 'images-cell';
    
    if (product.images && product.images.length > 0) {
        product.images.forEach(imageUrl => {
            const imgContainer = document.createElement('div');
            imgContainer.className = 'image-container';
            
            const img = document.createElement('img');
            img.src = imageUrl;
            img.alt = product.title;
            img.onerror = function() {
                this.src = 'https://via.placeholder.com/150?text=No+Image';
            };
            
            imgContainer.appendChild(img);
            imagesCell.appendChild(imgContainer);
        });
    } else {
        imagesCell.textContent = 'Không có hình ảnh';
    }
    
    row.appendChild(imagesCell);
    
    // Tên sản phẩm
    const titleCell = document.createElement('td');
    titleCell.textContent = product.title;
    row.appendChild(titleCell);
    
    // Giá
    const priceCell = document.createElement('td');
    priceCell.textContent = `$${product.price}`;
    priceCell.className = 'price-cell';
    row.appendChild(priceCell);
    
    // Mô tả
    const descCell = document.createElement('td');
    descCell.textContent = product.description || 'Không có mô tả';
    descCell.className = 'description-cell';
    row.appendChild(descCell);
    
    // Danh mục
    const categoryCell = document.createElement('td');
    if (product.category) {
        categoryCell.textContent = product.category.name;
    } else {
        categoryCell.textContent = 'N/A';
    }
    row.appendChild(categoryCell);
    
    return row;
}

// Gọi hàm getAll khi trang được tải
document.addEventListener('DOMContentLoaded', function() {
    getAll();
    
    // Thêm event listener cho ô tìm kiếm
    const searchInput = document.getElementById('searchInput');
    searchInput.addEventListener('input', function(e) {
        const searchTerm = e.target.value;
        filterProducts(searchTerm);
    });
    
    // Thêm event listener cho dropdown items per page
    const itemsPerPageSelect = document.getElementById('itemsPerPage');
    itemsPerPageSelect.addEventListener('change', function(e) {
        itemsPerPage = parseInt(e.target.value);
        currentPage = 1; // Reset về trang 1 khi thay đổi items per page
        displayProducts();
    });
});

