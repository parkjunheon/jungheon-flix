// API 설정
const API_KEY = 'b99a5cfa8faa446f98a3b36bd74e62bc';
const API_URL = 'https://api.themoviedb.org/3/movie/now_playing';
const IMG_BASE_URL = 'https://image.tmdb.org/t/p/w500';
const IMG_PLACEHOLDER = 'https://via.placeholder.com/500x750/2f2f2f/ffffff?text=No+Image';

// DOM 요소
const moviesContainer = document.getElementById('movies-container');
const header = document.querySelector('header');

// 무한 스크롤 변수
let currentPage = 1;
let totalPages = 1;
let isLoading = false;

// 영화 데이터 가져오기
async function fetchMovies(page = 1) {
    if (isLoading) return;
    
    isLoading = true;
    
    // 로딩 인디케이터 추가
    if (page > 1) {
        const loadingDiv = document.createElement('div');
        loadingDiv.classList.add('loading');
        loadingDiv.id = 'loading-indicator';
        loadingDiv.textContent = '더 많은 영화 로딩 중...';
        moviesContainer.appendChild(loadingDiv);
    }
    
    try {
        const response = await fetch(`${API_URL}?api_key=${API_KEY}&language=ko-KR&page=${page}`);
        
        if (!response.ok) {
            throw new Error('영화 데이터를 가져오는데 실패했습니다.');
        }
        
        const data = await response.json();
        totalPages = data.total_pages;
        currentPage = page;
        
        // 로딩 인디케이터 제거
        const loadingIndicator = document.getElementById('loading-indicator');
        if (loadingIndicator) {
            loadingIndicator.remove();
        }
        
        displayMovies(data.results, page > 1);
    } catch (error) {
        console.error('Error:', error);
        
        // 로딩 인디케이터 제거
        const loadingIndicator = document.getElementById('loading-indicator');
        if (loadingIndicator) {
            loadingIndicator.remove();
        }
        
        if (page === 1) {
            moviesContainer.innerHTML = '<div class="error">영화를 불러오는 중 오류가 발생했습니다. 나중에 다시 시도해주세요.</div>';
        }
    } finally {
        isLoading = false;
    }
}

// 영화 카드 생성
function createMovieCard(movie) {
    const { title, poster_path, vote_average, release_date, overview } = movie;
    
    const movieCard = document.createElement('div');
    movieCard.classList.add('movie-card');
    
    const posterUrl = poster_path ? `${IMG_BASE_URL}${poster_path}` : IMG_PLACEHOLDER;
    const rating = vote_average ? vote_average.toFixed(1) : 'N/A';
    const releaseDate = release_date || '미정';
    const movieOverview = overview || '줄거리 정보가 없습니다.';
    
    movieCard.innerHTML = `
        <img src="${posterUrl}" alt="${title}" class="movie-poster" loading="lazy">
        <div class="movie-overlay">
            <div class="overlay-content">
                <h3 class="overlay-title">${title}</h3>
                <div class="overlay-rating">
                    <span>⭐</span> ${rating}
                </div>
                <div class="overlay-release-date">
                    <span>📅</span> ${releaseDate}
                </div>
                <p class="overlay-overview">${movieOverview}</p>
            </div>
        </div>
        <div class="movie-info">
            <h3 class="movie-title">${title}</h3>
            <div class="movie-rating">
                <span>⭐</span> ${rating}
            </div>
            <div class="movie-date">📅 ${releaseDate}</div>
        </div>
    `;
    
    return movieCard;
}

// 영화 목록 표시
function displayMovies(movies, append = false) {
    // 첫 페이지인 경우 기존 내용 지우기
    if (!append) {
        moviesContainer.innerHTML = '';
    }
    
    if (movies.length === 0 && !append) {
        moviesContainer.innerHTML = '<div class="error">표시할 영화가 없습니다.</div>';
        return;
    }
    
    movies.forEach(movie => {
        const movieCard = createMovieCard(movie);
        moviesContainer.appendChild(movieCard);
    });
}

// 무한 스크롤 감지
function handleInfiniteScroll() {
    const { scrollTop, scrollHeight, clientHeight } = document.documentElement;
    
    // 페이지 하단에 가까워지면 (100px 전에) 다음 페이지 로드
    if (scrollTop + clientHeight >= scrollHeight - 100) {
        if (currentPage < totalPages && !isLoading) {
            fetchMovies(currentPage + 1);
        }
    }
}

// 스크롤 이벤트 - 헤더 배경 변경 & 무한 스크롤
window.addEventListener('scroll', () => {
    // 헤더 배경 변경
    if (window.scrollY > 50) {
        header.classList.add('scrolled');
    } else {
        header.classList.remove('scrolled');
    }
    
    // 무한 스크롤
    handleInfiniteScroll();
});

// 페이지 로드 시 영화 데이터 가져오기
document.addEventListener('DOMContentLoaded', () => {
    fetchMovies(1);
});

