//Load Firebase.
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.3.0/firebase-app.js";

import {
    getDatabase,
    query,
    limitToLast,
    limitToFirst,
    remove,
    onChildAdded,
    onDisconnect,
    ref,
    get,
    set,
    onValue,
    increment,
    push
} from "https://www.gstatic.com/firebasejs/12.3.0/firebase-database.js";
//ExPat Initialize.
import { getMessaging, getToken, onMessage } from "https://www.gstatic.com/firebasejs/12.3.0/firebase-messaging.js";
import { getFunctions, httpsCallable } from "https://www.gstatic.com/firebasejs/12.3.0/firebase-functions.js";

//Initilize
const App = initializeApp({
    apiKey: "AIzaSyBunyChVwR7Wq0CeQ1J2vaCUW1onWBXpEU",
    authDomain: "ex-patriot.firebaseapp.com",
    projectId: "ex-patriot",
    messagingSenderId: "407951799946",
    appId: "1:407951799946:web:2b7b91807ef6ed3841df73",
    databaseURL: "https://ex-patriot-default-rtdb.firebaseio.com/"
}, "exPat");

const fbMessaging = getMessaging(App);
const fbFunctions = getFunctions(App);
const db = getDatabase(App)

window.logIn = async function (user, key) {
    //Clear input fields
    document.getElementById("userName").value = "";
    document.getElementById("password").value = "";
    document.getElementById("LogIn").style.display = "none";
    //Attempt Server-side login.
    var result = await httpsCallable(fbFunctions, "attemptLogIn")({
        user: user,
        key: key
    });
    //Check success.
    if (result.data != "Log In Failed!") {
        //Set session info.
        client.ExPat.User = user;
        client.ExPat.Session = result.data;
        updateCookie();

        //Show Declaration or failure.
        document.getElementById("ExPatDeclaration").removeAttribute("Hidden", "True");

        //Get Club Memberships
        var clubs = await inquire("Memberships");
        await populateExplorer(clubDirect, clubs, "clubs", "loadRooms(this.innerText)");

        clubDirect.insertAdjacentHTML(
            "beforeend",
            "<div id='newClubButton' onclick='createClub()'>+</div>"
        );

        //Load User Settings
        document.getElementById("UserSettingsNameDisplay").innerText = user;
        document.getElementById("RoomSettings").style.display = "flex";
        loadUserSettings()


    } else document.getElementById("LogIn").innerHTML = "Log in failed.";
}
window.logout = async function () {
    //Set session info.
    client.ExPat.User = "Signed-Out";
    client.ExPat.Session = "None";
    updateCookie();

    //Swap Login for Declaration.
    document.getElementById("LogIn").style.display = "flex";
    document.getElementById("ExPatDeclaration").setAttribute("Hidden", "True");

    clubDirect.innerHTML = "";
    roomDirect.innerHTML = "";
}
//Auto logIn
window.autoLogIn = async function (user, key) {
    //Attempt Server-side login.
    var result = await inquire("confirmToken")

    //Check success.
    if (result.data != "Log In Failed!") {
        //Swap Login for Declaration.
        document.getElementById("LogIn").style.display = "none";
        document.getElementById("ExPatDeclaration").removeAttribute("Hidden", "True");

        //Get Club Memberships
        var clubs = await inquire("Memberships");
        await populateExplorer(clubDirect, clubs, "clubs", "loadRooms(this.innerText)")
        clubDirect.insertAdjacentHTML(
            "beforeend",
            "<div id='newClubButton' onclick='createClub()'>+</div>"
        );


    } else document.getElementById("LogIn").innerHTML = "Log in failed.";
    
    //Load User Settings
        document.getElementById("UserSettingsNameDisplay").innerText = client.ExPat.User;
        document.getElementById("RoomSettings").style.display = "flex";
        loadUserSettings()
}

window.loadUserSettings = async function () {
    var userSettings = await inquire("UserSettings");
}

//Fill lists with contents, usually from the server.
window.populateExplorer = function (container, content, contentClass, clickFunc) {
    Object.entries(content).forEach(x => {
        x = x[0];
        container.insertAdjacentHTML("beforeend", "<div class='" + contentClass + "' onclick=\"" + clickFunc + "\">" + x + "</div>")
    })
}

window.inquire = async function (inquiry, context) {
    var result = await httpsCallable(fbFunctions, "authorize")({
        user: client.ExPat.User,
        inquiry: inquiry,
        key: client.ExPat.Session,
        context: context
    });

    console.log("Inquiry Result:")
    console.log(result.data)
    return result.data
}

window.loadRooms = async function (clubName) {
    roomDirect.innerHTML = "";

    activeClub = await inquire("ClubRooms", clubName);

    console.log(activeClub)
    clubDeclaration.innerText = activeClub.Declaration;
    populateExplorer(roomDirect, activeClub.Rooms, "rooms", "openRoom(this.innerText)");
}

window.openRoom = async function (room) {
    //inquire about room details.
    var room = activeClub.Rooms[room];
    //Check Participance.
    if (room.Participants[client.ExPat.User] == "") {
        var chatHTML = await fetch("../Chat/Chatroom.html");
        chatHTML = await chatHTML.text();
        roomApp.innerHTML = chatHTML
    } else roomApp.innerText = "Sorry, This room is private."
    //load room
    //load room settings
    //inquire club permissions?
}

window.createClub= async function (){
    var newClubHTML = await fetch("../Chat/NewClub.html");
        newClubHTML = await newClubHTML.text();
        roomApp.innerHTML = newClubHTML
        clubDeclaration.innerText="Blood is no thicker than water. Your life is your own to define, as are the people you keep near.\n - W.S.";
}

if (client.ExPat.Session) {
    autoLogIn()
}