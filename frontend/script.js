// LOAD NOTES
window.onload = function(){
    let token = localStorage.getItem("token");

    if(!token){
        window.location.href = "login.html";
        return;
    }

    fetch("http://localhost:3000/notes", {
        headers: {
            "Authorization": token
        }
    })
    .then(res=>res.json())
    .then(data=>display(data));
};

// ADD NOTE
function addNote(){
    let input = document.getElementById("note").value;
    if(input===null||input==="")return;
    fetch("http://localhost:3000/notes",{
        method:"POST",
        headers:{
            "Content-Type":"application/json",
            "Authorization": localStorage.getItem("token")
        },
        body: JSON.stringify({note:input})
    })
    .then(res=>res.json())
    .then(data=>display(data));

    document.getElementById("note").value="";
}

// DISPLAY
function display(data){
    let list = document.getElementById("notelist");
    list.innerHTML="";

    data.forEach(note=>{
        let li = document.createElement("li");
        li.innerHTML = note.note;

        let del = document.createElement("button");
        del.innerHTML = "Delete";

        let edit = document.createElement("button");
        edit.innerHTML = "Edit";

        del.onclick = ()=>{
            fetch("http://localhost:3000/notes/"+note.id,{
                method:"DELETE",
                headers:{
                    "Authorization": localStorage.getItem("token")
                }
            })
            .then(res=>res.json())
            .then(data=>display(data));
        };

        edit.onclick = ()=>{
            let newText = prompt("Edit note",note.note);
            if(!newText) return;

            fetch("http://localhost:3000/notes/"+note.id,{
                method:"PUT",
                headers:{
                    "Content-Type":"application/json",
                    "Authorization": localStorage.getItem("token")
                },
                body: JSON.stringify({note:newText})
            })
            .then(res=>res.json())
            .then(data=>display(data));
        };

        li.appendChild(del);
        li.appendChild(edit);
        list.appendChild(li);
    });
}

// REGISTER
function register(){
    let username = document.getElementById("username").value;
    let password = document.getElementById("password").value;

    fetch("http://localhost:3000/register",{
        method:"POST",
        headers:{
            "Content-Type":"application/json"
        },
        body: JSON.stringify({username,password})
    })
    .then(res=>res.text())
    .then(msg=>{
        alert(msg);
        window.location.href="login.html";
    });
}

// LOGIN
function login(){
    let username = document.getElementById("username").value;
    let password = document.getElementById("password").value;

    fetch("http://localhost:3000/login",{
        method:"POST",
        headers:{
            "Content-Type":"application/json"
        },
        body: JSON.stringify({username,password})
    })
    .then(res=>res.json())
    .then(data=>{
        localStorage.setItem("token",data.token);
        window.location.href="index.html";
    });
}
function logout(){
    localStorage.removeItem("token");
    window.location.href="./login.html";
}