let cash = 10000000;
let reputation = 50;
let aircraft = 0;
let routes = 0;

function updateDisplay() {

    document.getElementById("cash").innerText =
        "£" + cash.toLocaleString();

    document.getElementById("reputation").innerText =
        reputation;

    document.getElementById("aircraft").innerText =
        aircraft;

    document.getElementById("routes").innerText =
        routes;
}

function addLog(message){

    document.getElementById("gameLog").innerHTML =
        message + "<br><br>" +
        document.getElementById("gameLog").innerHTML;
}

function leaseAircraft(){

    if(cash >= 90000){

        cash -= 90000;
        aircraft++;

        addLog("Leased ATR72 aircraft.");

        updateDisplay();
    }
}

function openRoute(){

    if(aircraft > routes){

        routes++;

        addLog("New route opened.");

        updateDisplay();
    }
    else{
        addLog("You need more aircraft.");
    }
}

function endMonth(){

    let revenue = routes * 120000;

    cash += revenue;

    addLog(
        "Month completed. Revenue: £" +
        revenue.toLocaleString()
    );

    updateDisplay();
}

updateDisplay();
