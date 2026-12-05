// loot table that will be used
const Loot = [];

// used for disabling or enabling split value rendering, as well as a few other things in the Split section
let splitEnable = false;

// event listeners
document.getElementById("party-num").addEventListener("input", updateUI);
document.getElementById("loot-add-button").addEventListener("click", addLoot);
document.getElementById("loot-split-button").addEventListener("click", updateUI);

function updateUI() {
    // calculate totals
    let lootTotal = (getTotal()).toFixed(2);
    // render loot list
    let lootRows = document.getElementById("lootRows");
    let listTotalHolder = document.getElementById("total-holder-list");
    lootRows.innerHTML = "";
    for (let i = 0; i < Loot.length; i++) {
        // row
        let row = document.createElement("div");
        row.className = "loot-row";
        // name
        let nameCell = document.createElement("div");
        nameCell.className = "loot-cell";
        nameCell.innerText = Loot[i].name;
        // value   
        let valueCell = document.createElement("div");
        valueCell.className = "loot-cell";
        valueCell.innerText = Loot[i].value;
        // quantity
        let quantityCell = document.createElement("div");
        quantityCell.className = "loot-cell";
        quantityCell.innerText = Loot[i].quantity;
        // action
        let actionCell = document.createElement("div");
        actionCell.className = "loot-cell loot-actions";
        // remove button
        let removeBtn = document.createElement("button");
        removeBtn.innerText = "Remove";
        removeBtn.addEventListener("click", function () {
            removeLoot(i);
        });

        // append everything to the list
        actionCell.appendChild(removeBtn);

        row.appendChild(nameCell);
        row.appendChild(valueCell);
        row.appendChild(quantityCell);
        row.appendChild(actionCell);

        lootRows.appendChild(row);
    }

    // if the table would be empty due to no loot...
    if (Loot.length == 0) {
        // this gets EVERY element with the class loot-header
        document.querySelectorAll('.loot-header').forEach(element => {
            element.hidden = true;
        });
        errorSend("list-error", "No Loot added.");
    } else {
        document.querySelectorAll('.loot-header').forEach(element => {
            element.hidden = false;
        });
        errorSend("list-error", "[CLEAR]");
    }

    listTotalHolder.innerText = `Total Loot: $${lootTotal}`;

    // calculate split
    let partySize = document.getElementById("party-num").value;
    const Party = [];
    for (let i = 1; i <= partySize; i++) {
        Party.push({
            memberNumber: i,
            lootGiven: [],
            totalValueGiven: 0
        })
    }
    
    // validation goes in order of party size -> loot count
    if (partySize == "" || isNaN(partySize) || partySize <= 0) {
        errorSend("split-error", "Party count is not a number, is empty, or is less than 1!");
        splitEnable = false;
    } else if (Loot.length == 0) {
        errorSend("split-error", "You must add at least 1 piece of loot!");
        splitEnable = false;
    } else {
        errorSend("split-error", "[CLEAR]");
        splitEnable = true;
    }

    // new version of the loot splitting thing i had that's going unused because we have to split total value and not individual items :\

    // splits the loot per party member, also takes item quantity into account
    //let sortedLoot = [...Loot].sort((a, b) => (b.value * b.quantity) - (a.value * a.quantity));
    /*for (let i = 0; i < sortedLoot.length; i++) {
        
        // distribute each individual item
        for (let k = 0; k < sortedLoot[i].quantity; k++) {

            let lowestMember = Party[0];

            // find the member with the lowest total value
            for (let j = 1; j < Party.length; j++) {
                if (Party[j].totalValueGiven < lowestMember.totalValueGiven) {
                    lowestMember = Party[j];
                }
            }
            // give one item to the lowest-value member
            lowestMember.lootGiven.push(sortedLoot[i].name + " ($" +Number(sortedLoot[i].value).toFixed(2) + ")");

            lowestMember.totalValueGiven += Number(sortedLoot[i].value);
        }
        

        
    }*/

    let lootSplit = (getTotal() / Party.length).toFixed(2);

    for (let i = 0; i < Party.length; i++) {
        Party[i].totalValueGiven = lootSplit;
    }
    
    // enable/disable split button
    let splitButton = document.getElementById("loot-split-button");
    
    if (splitEnable == true) {
        splitButton.disabled = false;
    } else {
        splitButton.disabled = true;
    }

    // show/hide results

    // split list
    let splitContainer = document.getElementById("split-log");
    splitContainer.innerHTML = ""; //clean container out

    if (splitEnable) {
        for (let i = 0; i < Party.length; i++) {
            let hr = document.createElement("hr");
            let member = document.createElement("p");
            member.innerText = "Member " + Party[i].memberNumber;
            splitContainer.appendChild(member);

            /*for (let j = 0; j < Party[i].lootGiven.length; j++) {
                let loot = document.createElement("p");
                loot.innerText = "Loot: " + Party[i].lootGiven[j];
                splitContainer.appendChild(loot);
            }*/

            // member total value 
            let memberTotal = document.createElement("p");
            memberTotal.innerText = "Total value: $" + Number(Party[i].totalValueGiven).toFixed(2);
            splitContainer.appendChild(memberTotal);
        
            splitContainer.appendChild(hr);
        }
    }

    // split totals
    let splitTotalHolder = document.getElementById("total-holder-split");
    let lootPerHolder = document.getElementById("loot-per-member-holder");

    if (splitEnable) {
        splitTotalHolder.innerText = `Total Loot: $${lootTotal}`;
        lootPerHolder.innerText = `Loot Per Party Member: $${lootSplit}`;
    } else {
        splitTotalHolder.innerText = `Total Loot: -`;
        lootPerHolder.innerText = `Loot Per Party Member: -`;
    }

    
}

// renders error messages on the page
// l = element to apply error to, e = error message
// when using "[CLEAR]" for e, removes error message instead
function errorSend(l, e) {
    const Container = document.getElementById(l);
    Container.innerHTML = ""; // clean container out
    if (e != "[CLEAR]") {
        const Error = document.createElement("p");
        Error.innerText = e;
        Container.appendChild(Error);
    }
}

// this line is specifically for showing the "No loot" error in the loot list section
errorSend("list-error", "No loot added.")

// helper function for getting the total value
function getTotal() {
    let total = 0;

    for (let i = 0; i < Loot.length; i++) {
        total += Number(Loot[i].value * Loot[i].quantity);
    }

    return total;
}

// adds loot to the loot list, then calls renderLoot()
function addLoot() {
    // input info (existing elements)
    let lootName = document.getElementById("lootName").value;
    let lootValue = document.getElementById("lootValue").value;
    let lootQuantity = document.getElementById("lootQuantity").value;
    
    // validation
    if (lootName == "" || lootValue == "" || lootQuantity == "") {
        errorSend("add-error", "Loot Name, Value, or Quantity is empty!");
        return;
    } else if (isNaN(lootValue) || lootValue <= 0) {
        errorSend("add-error", "Loot Value must be a number that is above 0.");
        return;
    } else if (isNaN(lootQuantity) || lootQuantity <= 0) {
        errorSend("add-error", "Loot Quantity must be a number that is above 0.");
        return;
    }

    errorSend("add-error", "[CLEAR]");

    Loot.push({name: lootName, value: Number(lootValue).toFixed(2), quantity: Number(lootQuantity)});

    //renderLoot();
    updateUI();
}

function removeLoot(index) {
    Loot.splice(index, 1);
    updateUI();
}

// runs on start
updateUI();
