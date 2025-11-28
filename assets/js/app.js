const cl = console.log;

const movieForm = document.getElementById('movieForm');
const rowContainer = document.getElementById('rowContainer');
const movieModelBtn = document.getElementById('movieModelBtn');
const backDrop =document.getElementById('backDrop');
const movieModel = document.getElementById('movieModel');
const movieName = document.getElementById('movieName');
const movieImg = document.getElementById('movieImg');
const movieDes = document.getElementById('movieDes');
const movieRating = document.getElementById('movieRating');
const addBtn = document.getElementById('addBtn');
const updateBtn = document.getElementById('updateBtn');
const closeBtn = [...document.querySelectorAll(".closeBtn")];
const loader = document.getElementById('loader');


const onMovieModelEvent = () => {
    backDrop.classList.toggle("active");
    movieModel.classList.toggle("active");
    movieForm.reset();
    addBtn.classList.remove("d-none");
    updateBtn.classList.add("d-none");
}

function loder(flag){
    if(flag){
        loader.classList.remove('d-none');
    }else{
        loader.classList.add('d-none');
    }
}

function snackBar(title,icon){
    Swal.fire({
        title,
        icon,
        timer:2000
    })
}



function blogObjToArr(obj){
    let arr = [];
    for(const key in obj){
        obj[key].id = key
        // let res = {...obj, id : key}
        arr.unshift(obj[key])
    }
    return arr
}


const badgeRating = (rating) => {
    if(rating > 7) {
        return "badge-success"
    }else if(rating > 5 && rating <= 7){
        return "badge-warning"
    }else{
        return "badge-danger"
    }
}






let BASE_URL = `https://blog-task-4-default-rtdb.firebaseio.com`;
let MOVIE_URL = `${BASE_URL}/movies.json`;

function fetchAllMovie () {
    loder(true);
    fetch(MOVIE_URL,{
        method : "GET",
        body : null,
        headers: {
            "auth": "Token for Ls",
            "Content-type": "application/json"
        }
    })
    .then(res => res.json())
    
    .then(data => {
        cl(data);
        let moviesArr = blogObjToArr(data);
        cl(moviesArr);
        createCards(moviesArr);
    })
    .catch(err => cl(err))
    .finally(() => loder(false));
}

fetchAllMovie();

function onSubmit (eve) {
    eve.preventDefault();

    let movieObj = {
        title : movieName.value,
        content : movieDes.value,
        path :movieImg.value,
        rating : movieRating.value
    }
     
    fetch(MOVIE_URL,{
        method : "POST",
        body : JSON.stringify(movieObj),
        headers : {
            "auth": "Token for Ls",
            "Content-type": "application/json"
        }
    })
    .then(res => res.json())
    .then(data => {
        cl(data);

        // movieForm.reset();
        onMovieModelEvent();

        let divs = document.createElement('div');
        divs.className = "col-md-3 mb-4";
        divs.id = data.name;
        divs.innerHTML = `
                     <div class="card movie-card text-white">
                    <div class="card-header">
                        <div class="row">
                            <div class="col-10">
                                <h2>${movieObj.title}</h2>
                            </div>
                            <div class="col-2">
                                <h4><span class="badge ${badgeRating(movieObj.rating)}">${movieObj.rating}</span></h4>
                            </div>
                        </div>
                    </div>
                    <div class="card-body p-0">
                        <figure>
                            <img src="${movieObj.path}" alt="${movieObj.title}" title="${movieObj.title}">
                            <figcaption>
                                <h5>${movieObj.title}</h5>
                                <p>
                                ${movieObj.content}
                                    </p>
                            </figcaption>
                        </figure>
                    </div>
                    <div class="card-footer d-flex justify-content-between">
                        <button class="btn btn-sm nfx-sec-btn" onclick = "onEdit(this)">Edit</button>
                         <button class="btn btn-sm nfx-pri-btn" onclick="onRemove(this)">Remove</button>
                    </div>
                </div>
        `
        rowContainer.prepend(divs);
        onMovieModelEvent();
    })
    .catch(err => snackBar(err,'error'))
    .finally(() => loder(false));
}

function createCards (arr) {
    let result = arr.map(movie => {
        return `
                <div class=" col-md-3 mb-4" id="${movie.id}">
                <div class="card movie-card text-white">
                    <div class="card-header">
                        <div class="row">
                            <div class="col-10">
                                <h2>${movie.title}</h2>
                            </div>
                            <div class="col-2">
                                <h4><span class="badge ${badgeRating(movie.rating)}">${movie.rating}</span></h4>
                            </div>
                        </div>
                    </div>
                    <div class="card-body p-0">
                        <figure>
                            <img src="${movie.path}" alt="${movie.title}" title="${movie.title}">
                            <figcaption>
                                <h5>${movie.title}</h5>
                                <p>
                                ${movie.content}
                                    </p>
                            </figcaption>
                        </figure>
                    </div>
                    <div class="card-footer d-flex justify-content-between">
                        <button class="btn btn-sm nfx-sec-btn" onclick = "onEdit(this)">Edit</button>
                         <button class="btn btn-sm nfx-pri-btn" onclick="onRemove(this)">Remove</button>
                    </div>
                </div>
            </div>
        `
    }).join('');
    rowContainer.innerHTML = result;
}

function onRemove (ele) {
    loder (true);

  Swal.fire({
  title: "Are you sure?",
  showCancelButton: true,
  confirmButtonColor: "#3085d6",
  cancelButtonColor: "#d33",
  confirmButtonText: "Yes, delete it!"
}).then((result) => {
  if (result.isConfirmed) {
     let REMOVE_ID = ele.closest('.col-md-3').id;

    let REMOVE_URL = `${BASE_URL}/movies/${REMOVE_ID}.json`;

    fetch(REMOVE_URL,{
        method : "DELETE",
        body : null,
        headers : {
            "auth": "Token for Ls",
            "Content-type": "application/json"
        }
    })
    .then(res => res.json())
    .then(data => {
        cl(data);
        ele.closest('.col-md-3').remove();
        snackBar(`Moviecard with id ${REMOVE_ID} is removed successfully !!!`,'success');
    })
    .catch(err => snackBar(err,'error'))
    .finally(() => {
        loder(false)
    })
  }
  loder(false);
});
}

function onEdit (ele) {
    loder(true);
    let EDIT_ID = ele.closest('.col-md-3').id;

    localStorage.setItem("EDIT_ID",EDIT_ID);

    onMovieModelEvent();
    let EDIT_URL = `${BASE_URL}/movies/${EDIT_ID}.json`;

    fetch(EDIT_URL,{
        method : "GET",
        body : null,
         headers : {
            "auth": "Token for Ls",
            "Content-type": "application/json"
        }
    })
    .then(res => res.json())
    .then(data => {
        movieName.value = data.title;
        movieDes.value = data.content;
        movieImg.value = data.path;
        movieRating.value = data.rating;

        addBtn.classList.add('d-none');
        updateBtn.classList.remove('d-none');
    })
    .catch(err => snackBar(err,'error'))
    .finally(() => loder(false));
}


function onUpdate () {
    let UPDATE_ID = localStorage.getItem("EDIT_ID");
    let UPDATE_URL = `${BASE_URL}/movies/${UPDATE_ID}.json`;

    let UPDATED_OBJ = {
        title : movieName.value,
        content : movieDes.value,
        path : movieImg.value,
        rating : movieRating.value,
        id : UPDATE_ID
    }

    fetch(UPDATE_URL, {
        method : "PATCH",
        body : JSON.stringify(UPDATED_OBJ),
        headers : {
            "auth": "Token for Ls",
            "Content-type": "application/json"
        }
    })
    .then(res => res.json())
    .then(data => {
        cl(data);

        let getId = document.getElementById(UPDATE_ID);
        getId.innerHTML = `
            <div class="card movie-card text-white">
                    <div class="card-header">
                        <div class="row">
                            <div class="col-10">
                                <h2>${UPDATED_OBJ.title}</h2>
                            </div>
                            <div class="col-2">
                                <h4><span class="badge ${badgeRating(UPDATED_OBJ.rating)}">${UPDATED_OBJ.rating}</span></h4>
                            </div>
                        </div>
                    </div>
                    <div class="card-body p-0">
                        <figure>
                            <img src="${UPDATED_OBJ.path}" alt="${UPDATED_OBJ.title}" title="${UPDATED_OBJ.title}">
                            <figcaption>
                                <h5>${UPDATED_OBJ.title}</h5>
                                <p>
                                ${UPDATED_OBJ.content}
                                    </p>
                            </figcaption>
                        </figure>
                    </div>
                    <div class="card-footer d-flex justify-content-between">
                        <button class="btn btn-sm nfx-sec-btn" onclick = "onEdit(this)">Edit</button>
                         <button class="btn btn-sm nfx-pri-btn" onclick="onRemove(this)">Remove</button>
                    </div>
                </div>
        `
        onMovieModelEvent();
        updateBtn.classList.add('d-none');
        addBtn.classList.remove('d-none');
    })
    .catch(err => snackBar(err, 'error'))
    .finally(() => loder(false));

}














closeBtn.forEach(p => {
    p.addEventListener("click", onMovieModelEvent)
});
movieModelBtn.addEventListener('click',onMovieModelEvent);
updateBtn.addEventListener('click',onUpdate);
movieForm.addEventListener('submit',onSubmit);