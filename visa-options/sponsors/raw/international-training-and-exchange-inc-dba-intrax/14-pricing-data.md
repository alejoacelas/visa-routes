URL: https://www.globalinternships.com/how-it-works/pricing
Fetched: 2026-12-05
Note: inline pricing data (JSON-LD and calculator script) from the page source; the calculator renders prices only in the browser

{
  "@context": "https://schema.org",
  "@graph": [
    {
      "@id": "https://www.globalinternships.com/how-it-works/cost-and-benefits#webpage",
      "@type": "WebPage",
      "about": {
        "@id": "https://www.globalinternships.com/how-it-works/cost-and-benefits#service"
      },
      "description": "Understand the costs and benefits of J-1 visa sponsorship through Intrax Global Internships. Get the full picture before you apply and request info today.",
      "inLanguage": "en-US",
      "isPartOf": {
        "@id": "https://www.globalinternships.com/#website"
      },
      "name": "J-1 Visa Costs & Benefits",
      "url": "https://www.globalinternships.com/how-it-works/cost-and-benefits"
    },
    {
      "@id": "https://www.globalinternships.com/how-it-works/cost-and-benefits#service",
      "@type": "Service",
      "description": "J-1 visa sponsorship services for interns and trainees seeking U.S. work experience, including visa documentation, SEVIS fee payment, travel health insurance, and 24/7 emergency support.",
      "name": "J-1 Visa Sponsorship Program",
      "offers": [
        {
          "@type": "Offer",
          "description": "J-1 visa sponsorship for students currently enrolled or recently graduated from a post-secondary program",
          "name": "Intern Program - 1 to 3 months",
          "price": "660",
          "priceCurrency": "USD"
        },
        {
          "@type": "Offer",
          "description": "J-1 visa sponsorship for students currently enrolled or recently graduated from a post-secondary program",
          "name": "Intern Program - 4 to 6 months",
          "price": "765",
          "priceCurrency": "USD"
        },
        {
          "@type": "Offer",
          "description": "J-1 visa sponsorship for students currently enrolled or recently graduated from a post-secondary program",
          "name": "Intern Program - 7 to 9 months",
          "price": "870",
          "priceCurrency": "USD"
        },
        {
          "@type": "Offer",
          "description": "J-1 visa sponsorship for students currently enrolled or recently graduated from a post-secondary program",
          "name": "Intern Program - 10 to 12 months",
          "price": "975",
          "priceCurrency": "USD"
        },
        {
          "@type": "Offer",
          "description": "J-1 visa sponsorship for professionals with a post-secondary degree and one year of work experience, or 5+ years of work experience in their field",
          "name": "Trainee Program - 1 to 3 months",
          "price": "760",
          "priceCurrency": "USD"
        },
        {
          "@type": "Offer",
          "description": "J-1 visa sponsorship for professionals with a post-secondary degree and one year of work experience, or 5+ years of work experience in their field",
          "name": "Trainee Program - 4 to 6 months",
          "price": "865",
          "priceCurrency": "USD"
        },
        {
          "@type": "Offer",
          "description": "J-1 visa sponsorship for professionals with a post-secondary degree and one year of work experience, or 5+ years of work experience in their field",
          "name": "Trainee Program - 7 to 9 months",
          "price": "970",
          "priceCurrency": "USD"
        },
        {
          "@type": "Offer",
          "description": "J-1 visa sponsorship for professionals with a post-secondary degree and one year of work experience, or 5+ years of work experience in their field",
          "name": "Trainee Program - 10 to 12 months",
          "price": "1075",
          "priceCurrency": "USD"
        },
        {
          "@type": "Offer",
          "description": "J-1 visa sponsorship for professionals with a post-secondary degree and one year of work experience, or 5+ years of work experience in their field",
          "name": "Trainee Program - 13 to 18 months",
          "price": "1180",
          "priceCurrency": "USD"
        }
      ],
      "provider": {
        "@id": "https://www.globalinternships.com/#organization"
      },
      "serviceType": "J-1 Visa Sponsorship"
    }
  ]
}
-----
(function(){
  /* ===== PRICING DATA (from J1_Calculator_2027_Master_list_for_website (4).xlsx) ===== */
  // Total program cost by pricing group, month 1 through month 18
  var TIERS = {"1":[314900,324700,335200,346200,359000,372000,385000,398000,411000,424000,437000,450000,463000,476000,489000,502000,515000,528000],"2":[2000,2100,2200,2600,2700,2800,2900,3000,3100,3150,3250,3350,3450,3550,3650,3750,3850,3950],"3":[3000,3100,3200,3300,3400,3500,3600,3700,3800,3900,4000,4100,4200,4300,4400,4500,4600,4700],"5":[990,990,990,1040,1090,1140,1190,1240,1290,1340,1390,1440,1490,1540,1590,1640,1690,1740],"6":[1070,1170,1270,1370,1470,1570,1670,1770,1870,1970,2070,2170,2270,2370,2470,2570,2670,2770],"7":[1485,1550,1615,1710,1805,1900,1995,2090,2185,2280,2375,2470,2565,2660,2755,2850,2945,3040],"8":[1240,1355,1470,1585,1700,1815,1930,2045,2160,2275,2390,2505,2620,2735,2850,2965,3080,3195],"9":[1040,1110,1180,1250,1320,1390,1460,1530,1600,1670,1740,1810,1880,1950,2020,2090,2160,2230]};
  // Currency and add-on column per pricing group
  var GROUP = {
    1:{cur:"JPY",addCol:"jp",ins:true},
    2:{cur:"USD",addCol:"kr",ins:true},
    3:{cur:"USD",addCol:"asia",ins:true},
    5:{cur:"EUR",addCol:"eu",ins:false},
    6:{cur:"EUR",addCol:"eu",ins:true},
    7:{cur:"USD",addCol:"am",ins:true},
    8:{cur:"USD",addCol:"mea",ins:true},
    9:{cur:"EUR",addCol:"eu",ins:true}
  };
  // J-2 fees from the Asia Add'l Svcs tab (by month)
  var J2_JAPAN = {"1":155000,"2":186000,"3":217000,"4":248000,"5":278000,"6":309000,"7":339000,"8":368000,"9":398000,"10":428000,"11":457000,"12":486000,"13":516000,"14":545000,"15":574000,"16":604000,"17":633000,"18":662000};      // yen
  var J2_OTHER_ASIA = {"1":1025,"2":1350,"3":1675,"4":2000,"5":2325,"6":2650,"7":2975,"8":3300,"9":3625,"10":3950,"11":4275,"12":4600,"13":4925,"14":5250,"15":5575,"16":5900,"17":6225,"18":6550}; // USD

  // Each add-on returns one of:
  //   {amt:number, cur:"USD"}  price to add
  //   {na:"reason"}            shown but cannot be selected
  //   {hide:true}              not shown for this country
  var ADDONS = [
    {id:"site",name:"Host company site visit",
     desc:"Required if your host company has fewer than 25 employees and less than $3 million in annual revenue.",
     price:function(c){var p={jp:60000,kr:350,asia:400,eu:290,mea:335,am:250}[c];return {amt:p}}},
    {id:"remote",name:"Remote site visit fee",requires:"site",
     desc:"Added to the site visit if the visit requires travel of 80+ miles.",
     price:function(c){var p={kr:200,eu:120,mea:140,am:100}[c];return p?{amt:p}:{na:"Not offered"}}},
    {id:"exp",name:"Expedited application processing",
     desc:"4 business day processing for complete applications with full payment, provided the host company is compliant.",
     price:function(c){var p={jp:250000,kr:1200,asia:1800,eu:1200,mea:1380,am:1000}[c];return {amt:p}}},
    {id:"j2",name:"J-2 dependent",
     desc:"DS-2019 form for a dependent (spouse or child) plus the required J-2 insurance for the length of your program.",
     price:function(c,m){
       if(c==="jp") return {amt:J2_JAPAN[m]};
       if(c==="asia") return {amt:J2_OTHER_ASIA[m]};
       var base={kr:700,am:300,eu:600,mea:690}[c], mo={kr:135,am:135,eu:145,mea:165}[c];
       return {amt:base+mo*m};
     }}
  ];

  // Country to pricing group. null = no group assigned yet
  var COUNTRIES = {"Afghanistan":8,"Albania":6,"Algeria":8,"Andorra":6,"Angola":8,"Anguilla":7,"Antigua and Barbuda":7,"Argentina":7,"Armenia":8,"Aruba":7,"Australia":3,"Austria":5,"Azerbaijan":8,"Bahamas":7,"Bahrain":8,"Bangladesh":3,"Barbados":7,"Belarus":8,"Belgium":6,"Belize":7,"Benin":8,"Bermuda":7,"Bhutan":3,"Bolivia":7,"Bosnia And Herzegovina":6,"Botswana":8,"Bouvet Island":8,"Brazil":7,"British Indian Ocean Territory":8,"British Virgin Islands":7,"Brunei":3,"Bulgaria":6,"Burkina Faso":8,"Burundi":8,"Cabo Verde":8,"Cambodia":3,"Cameroon":8,"Canada":7,"Cayman Islands":7,"Central African Republic":8,"Chad":8,"Chile":7,"China":3,"Christmas Island":3,"Cocos (Keeling) Islands":3,"Colombia":7,"Comoros":8,"Congo":8,"Congo, The Democratic Republic of the":8,"Cook Islands":7,"Costa Rica":7,"Cote d'Ivoire":8,"Croatia":6,"Cuba":7,"Curacao":7,"Cyprus":6,"Czech Republic":6,"Denmark":6,"Djibouti":8,"Dominica":7,"Dominican Republic":7,"Ecuador":7,"Egypt":8,"El Salvador":7,"Equatorial Guinea":8,"Eritrea":8,"Estonia":6,"Eswatini":8,"Ethiopia":8,"Falkland Islands (Malvinas)":7,"Faroe Islands":6,"Fiji":3,"Finland":6,"France":9,"French Guiana":7,"French Polynesia":7,"Gabon":8,"Gambia":8,"Georgia":8,"Germany":5,"Ghana":8,"Gibraltar":8,"Greece":6,"Greenland":8,"Grenada":7,"Guadeloupe":7,"Guatemala":7,"Guernsey":6,"Guinea":8,"Guinea-Bissau":8,"Guyana":7,"Haiti":7,"Honduras":7,"Hong Kong":3,"Hungary":6,"Iceland":6,"India":3,"Indonesia":3,"Iran, Islamic Republic of":8,"Iraq":8,"Ireland":6,"Isle of Man":6,"Israel":8,"Italy":6,"Jamaica":7,"Japan":1,"Jersey":6,"Jordan":8,"Kazakhstan":8,"Kenya":8,"Kiribati":7,"Kosovo":6,"Kuwait":8,"Kyrgyzstan":8,"Laos":3,"Latvia":6,"Lebanon":8,"Lesotho":8,"Liberia":8,"Libya":8,"Liechtenstein":6,"Lithuania":6,"Luxembourg":6,"Macau":3,"Madagascar":8,"Malawi":8,"Malaysia":3,"Maldives":3,"Mali":8,"Malta":6,"Marshall Islands":3,"Martinique":7,"Mauritania":8,"Mauritius":8,"Mayotte":8,"Mexico":7,"Micronesia":3,"Moldova, Republic of":6,"Monaco":6,"Mongolia":3,"Montenegro":6,"Montserrat":7,"Morocco":8,"Mozambique":8,"Myanmar":3,"Namibia":8,"Nauru":3,"Nepal":3,"Netherlands":6,"New Caledonia":3,"New Zealand":3,"Nicaragua":7,"Niger":8,"Nigeria":8,"Niue":7,"Norfolk Island":3,"North Macedonia":6,"Norway":6,"Oman":8,"Pakistan":3,"Palau":3,"Palestinian Territory, Occupied":8,"Panama":7,"Papua New Guinea":3,"Paraguay":7,"Peru":7,"Philippines":3,"Pitcairn":7,"Poland":6,"Portugal":6,"Qatar":8,"Reunion":8,"Romania":6,"Russian Federation":8,"Rwanda":8,"Saint Barthelemy":7,"Saint Helena, Ascension and Tristan da Cunha":8,"Saint Kitts and Nevis":7,"Saint Lucia":7,"Saint Martin (French)":7,"Saint Pierre and Miquelon":7,"Saint Vincent and the Grenadines":7,"Samoa":7,"San Marino":6,"Sao Tome and Principe":8,"Saudi Arabia":8,"Senegal":8,"Serbia":6,"Seychelles":8,"Sierra Leone":8,"Singapore":3,"Sint Maarten (Dutch)":7,"Slovakia":6,"Slovenia":6,"Solomon Islands":3,"Somalia":8,"South Africa":8,"South Georgia and the South Sandwich Islands":7,"South Korea":2,"South Sudan":8,"Spain":6,"Sri Lanka":3,"Sudan":8,"Suriname":7,"Svalbard and Jan Mayen":8,"Sweden":6,"Switzerland":5,"Syrian Arab Republic":8,"Taiwan":3,"Tajikistan":8,"Tanzania, United Republic of":8,"Thailand":3,"Timor-Leste":3,"Togo":8,"Tokelau":7,"Tonga":3,"Trinidad and Tobago":7,"Tunisia":8,"Turkiye":8,"Turkmenistan":8,"Turks and Caicos Islands":7,"Tuvalu":3,"Uganda":8,"Ukraine":8,"United Arab Emirates":8,"United Kingdom":6,"Uruguay":7,"Uzbekistan":8,"Vanuatu":3,"Vatican City":6,"Venezuela":7,"Vietnam":3,"Wallis and Futuna":3,"Western Sahara":8,"Yemen":8,"Zambia":8,"Zimbabwe":8};

  // Office contact for detailed quotes
  function office(country,g){
    if(country==="South Korea") return "info@intraxkorea.kr";
    if(country==="Chile") return "Info@intrax.cl";
    if(g===1||g===2||g===3) return "info@ayusajapan.org";
    if(g===5||g===6||g===8||g===9) return "info@intraxeurope.com"; // Europe, Africa and Middle East pricing groups
    return "info@globalinternships.com";
  }
  var PRICE_YEAR = "2027";
  /* ===== END DATA ===== */

  var root=document.getElementById("igiCalc");
  var input=root.querySelector("#icCountry"), list=root.querySelector("#icList");
  var range=root.querySelector("#icMonths"), mVal=root.querySelector("#icMonthsVal");
  var mNote=root.querySelector("#icMonthsNote");
  var addonBox=root.querySelector("#icAddonList"), result=root.querySelector("#icResult");
  var contact=root.querySelector("#icContact"), contactTo=root.querySelector("#icContactTo");
  var clearBtn=root.querySelector("#icClear"), minus=root.querySelector("#icMinus"), plus=root.querySelector("#icPlus");
  var bar=root.querySelector("#icBar"), barPrice=root.querySelector("#icBarPrice"), barLabel=root.querySelector("#icBarLabel");
  var panel=root.querySelector("#icResultPanel"), panelVisible=false;
  var names=Object.keys(COUNTRIES).sort(function(a,b){return a.localeCompare(b)});
  var country=null, active=-1, checked={};

  function fmt(n,cur){
    var s=Math.round(n).toLocaleString("en-US");
    return cur==="JPY"?"¥"+s:cur==="EUR"?"€"+s:"$"+s;
  }
  function curName(c){return c==="JPY"?"Japanese yen":c==="EUR"?"euros":"U.S. dollars"}
  function monthsTxt(m){return m+(m===1?" month":" months")}

  // Country combobox
  function renderList(q){
    q=q.trim().toLowerCase();
    var m=names.filter(function(n){return n.toLowerCase().indexOf(q)!==-1});
    m.sort(function(a,b){
      var as=a.toLowerCase().indexOf(q)===0, bs=b.toLowerCase().indexOf(q)===0;
      return as===bs?0:as?-1:1;
    });
    list.innerHTML="";
    if(!m.length){list.innerHTML='<li class="ic-empty">No matching country</li>'}
    m.slice(0,60).forEach(function(n,i){
      var li=document.createElement("li");
      li.textContent=n; li.id="icOpt"+i; li.setAttribute("role","option");
      li.addEventListener("mousedown",function(e){e.preventDefault();choose(n)});
      list.appendChild(li);
    });
    active=-1; list.hidden=false; input.setAttribute("aria-expanded","true");
  }
  function closeList(){list.hidden=true;input.setAttribute("aria-expanded","false");input.removeAttribute("aria-activedescendant")}
  function choose(n){country=n;input.value=n;closeList();update();if(window.matchMedia("(max-width:760px)").matches)input.blur()}
  function move(d){
    var items=list.querySelectorAll("li[role=option]"); if(!items.length) return;
    active=(active+d+items.length)%items.length;
    items.forEach(function(li,i){li.setAttribute("aria-selected",i===active?"true":"false")});
    items[active].scrollIntoView({block:"nearest"});
    input.setAttribute("aria-activedescendant",items[active].id);
  }
  input.addEventListener("input",function(){country=null;renderList(input.value);update()});
  input.addEventListener("focus",function(){renderList(input.value)});
  input.addEventListener("blur",function(){
    setTimeout(closeList,100);
    var exact=names.filter(function(n){return n.toLowerCase()===input.value.trim().toLowerCase()})[0];
    if(exact&&!country) choose(exact);
  });
  input.addEventListener("keydown",function(e){
    if(e.key==="ArrowDown"){e.preventDefault();if(list.hidden)renderList(input.value);move(1)}
    else if(e.key==="ArrowUp"){e.preventDefault();move(-1)}
    else if(e.key==="Enter"){
      var items=list.querySelectorAll("li[role=option]");
      if(!list.hidden&&items.length){e.preventDefault();choose(items[active<0?0:active].textContent)}
    } else if(e.key==="Escape"){closeList()}
  });
  range.addEventListener("input",update);
  function step(d){var v=Math.min(18,Math.max(1,+range.value+d));range.value=v;update()}
  minus.addEventListener("click",function(){step(-1)});
  plus.addEventListener("click",function(){step(1)});
  clearBtn.addEventListener("click",function(){input.value="";country=null;update();input.focus()});
  root.querySelector("#icBarBtn").addEventListener("click",function(){
    panel.scrollIntoView({behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth",block:"start"});
  });
  // Hide the sticky bar once the full result panel is on screen
  if("IntersectionObserver" in window){
    new IntersectionObserver(function(es){panelVisible=es[0].isIntersecting;syncBar()},{threshold:0.15}).observe(panel);
  }
  var barText="";
  function syncBar(){bar.classList.toggle("ic-bar-hide",!barText||panelVisible)}
  function setBar(label,txt){barLabel.textContent=label;barPrice.textContent=txt||"";barText=txt||"";syncBar()}

  // Works out each add-on's state for the current country and length of stay
  function addonStates(g,m){
    return ADDONS.map(function(a){
      if(!g) return {a:a,off:true,label:""};
      var r=a.price(GROUP[g].addCol,m), cur=r.cur||GROUP[g].cur;
      var dep=a.requires&&!checked[a.requires];
      if(r.hide){checked[a.id]=false;return {a:a,hide:true}}
      var off=!!r.na||dep;
      if(off) checked[a.id]=false;
      return {a:a,off:off,amt:r.amt,cur:cur,label:r.na?r.na:"+"+fmt(r.amt,cur)};
    });
  }
  function renderAddons(states){
    addonBox.innerHTML="";
    states.forEach(function(s){
      if(s.hide) return;
      var a=s.a, row=document.createElement("label");
      row.className="ic-addon"+(s.off?" ic-off":"");
      row.innerHTML='<input type="checkbox" '+(checked[a.id]?"checked ":"")+(s.off?"disabled ":"")+'>'+
        '<span class="ic-addon-name"></span><span class="ic-addon-price"></span><span class="ic-addon-desc"></span>';
      row.querySelector(".ic-addon-name").textContent=a.name;
      row.querySelector(".ic-addon-price").textContent=s.label;
      row.querySelector(".ic-addon-desc").textContent=a.desc+(a.requires&&s.label!=="Not offered"?" Select the site visit first.":"");
      row.querySelector("input").addEventListener("change",function(e){checked[a.id]=e.target.checked;update()});
      addonBox.appendChild(row);
    });
  }

  // Builds the "Contact us" email with the user's selections filled in
  function setContact(m,g,picked,totalTxt){
    var to=office(country,g);
    var subj="IGI cost quote request: "+(country||"Country not selected")+", "+monthsTxt(m);
    var lines=[
      "Hello,","",
      "I used the cost calculator on globalinternships.com and would like a more detailed quote.","",
      "My selections:",
      "Country of citizenship: "+(country||"Not selected"),
      "Length of stay: "+monthsTxt(m),
      "Optional services: "+(picked.length?picked.join(", "):"None"),
      "Total shown: "+(totalTxt||"Not available online"),"",
      "My question:","[Type your question here]","",
      "Name:","Phone (optional):"
    ];
    contact.href="mailto:"+to+"?subject="+encodeURIComponent(subj)+"&body="+encodeURIComponent(lines.join("\r\n"));
    contactTo.textContent=to;
  }

  function update(){
    var m=+range.value;
    minus.disabled=m<=1; plus.disabled=m>=18;
    clearBtn.hidden=!input.value;
    mVal.textContent=monthsTxt(m);
    range.setAttribute("aria-valuetext",monthsTxt(m));
    range.style.setProperty("--fill",((m-1)/17*100)+"%");
    if(m>12){mNote.textContent="Stays of 13 to 18 months are available for Trainee programs only.";mNote.classList.add("ic-warn")}
    else{mNote.textContent="13 to 18 months is for Trainee programs only.";mNote.classList.remove("ic-warn")}

    var g=country?COUNTRIES[country]:null;
    var priced=g&&TIERS[g];
    var states=addonStates(priced?g:null,m);
    renderAddons(states);

    if(!country){
      result.innerHTML='<p class="ic-r-empty">Choose your country to see your price.</p>';
      setContact(m,null,[],null); setBar('',''); return;
    }
    if(!priced){
      result.innerHTML='<p class="ic-r-empty"></p>';
      result.firstChild.textContent="Online pricing is not available for "+country+" yet. Contact us and we will send you a quote.";
      setContact(m,g,[],null); setBar('',''); return;
    }
    var info=GROUP[g], base=TIERS[g][m-1], totals={}, rows="", picked=[];
    totals[info.cur]=base;
    states.forEach(function(s){
      if(!checked[s.a.id]) return;
      totals[s.cur]=(totals[s.cur]||0)+s.amt;
      picked.push(s.a.name+" ("+fmt(s.amt,s.cur)+")");
      rows+='<div class="ic-r-row"><span>'+s.a.name+'</span><span>+'+fmt(s.amt,s.cur)+'</span></div>';
    });
    // If an add-on is ever priced in a different currency, show each part separately
    var parts=Object.keys(totals).map(function(c){return fmt(totals[c],c)});
    var totalTxt=parts.join(" + ");
    var curLine=parts.length>1
      ?"Program fee in "+curName(info.cur)+". Some services are priced in U.S. dollars."
      :"Priced in "+curName(info.cur);
    var inc=info.ins
      ?"Application fee, J-1 visa services, SEVIS fee, health insurance, and support during your program."
      :"Application fee, J-1 visa services, SEVIS fee, and support during your program. Health insurance is not included.";
    result.innerHTML=
      '<p class="ic-r-label">Your total for '+monthsTxt(m)+'</p>'+
      '<p class="ic-r-price'+(parts.length>1?' ic-r-price-sm':'')+'">'+totalTxt+'</p>'+
      '<p class="ic-r-cur">'+curLine+'</p>'+
      '<div class="ic-r-rows"><div class="ic-r-row"><span>Program fee</span><span>'+fmt(base,info.cur)+'</span></div>'+rows+'</div>'+
      '<p class="ic-r-inc"><strong>Program fee includes</strong>'+inc+'</p>';
    setContact(m,g,picked,totalTxt);
    setBar("Your total for "+monthsTxt(m),totalTxt);
  }

  update();
})();
-----
(function(){
  /* ===== PRICING DATA (Premium Hospitality tab, J1_Calculator_2027_Master_list_for_website (3).xlsx) ===== */
  // Full Premium Hospitality price (sponsorship + placement) for months 6 through 12
  var PH = {
    asia:{cur:"USD",prices:{6:3670,7:3720,8:3770,9:3820,10:3870,11:3920,12:3970}}, // Japan + all Asia and Oceania except South Korea
    kr:  {cur:"USD",prices:{6:2800,7:2900,8:3000,9:3100,10:3150,11:3250,12:3350}}, // South Korea
    am:  {cur:"USD",prices:{6:2900,7:2995,8:3090,9:3185,10:3280,11:3375,12:3470}}, // Americas
    eu:  {cur:"EUR",prices:{6:2800,7:2900,8:3000,9:3100,10:3200,11:3300,12:3400}}, // All of Europe
    mea: {cur:"USD",prices:{6:3190,7:3290,8:3390,9:3490,10:3590,11:3690,12:3790}}  // Middle East and Africa
  };
  // Country to sponsorship pricing group (Country Codes tab). Used to pick the table above.
  var COUNTRIES = {"Afghanistan":8,"Albania":6,"Algeria":8,"Andorra":6,"Angola":8,"Anguilla":7,"Antigua and Barbuda":7,"Argentina":7,"Armenia":8,"Aruba":7,"Australia":3,"Austria":5,"Azerbaijan":8,"Bahamas":7,"Bahrain":8,"Bangladesh":3,"Barbados":7,"Belarus":8,"Belgium":6,"Belize":7,"Benin":8,"Bermuda":7,"Bhutan":3,"Bolivia":7,"Bosnia And Herzegovina":6,"Botswana":8,"Bouvet Island":8,"Brazil":7,"British Indian Ocean Territory":8,"British Virgin Islands":7,"Brunei":3,"Bulgaria":6,"Burkina Faso":8,"Burundi":8,"Cabo Verde":8,"Cambodia":3,"Cameroon":8,"Canada":7,"Cayman Islands":7,"Central African Republic":8,"Chad":8,"Chile":7,"China":2,"Christmas Island":3,"Cocos (Keeling) Islands":3,"Colombia":7,"Comoros":8,"Congo":8,"Congo, The Democratic Republic of the":8,"Cook Islands":7,"Costa Rica":7,"Cote d'Ivoire":8,"Croatia":6,"Cuba":7,"Curacao":7,"Cyprus":6,"Czech Republic":6,"Denmark":6,"Djibouti":8,"Dominica":7,"Dominican Republic":7,"Ecuador":7,"Egypt":8,"El Salvador":7,"Equatorial Guinea":8,"Eritrea":8,"Estonia":6,"Eswatini":8,"Ethiopia":8,"Falkland Islands (Malvinas)":7,"Faroe Islands":6,"Fiji":3,"Finland":6,"France":9,"French Guiana":7,"French Polynesia":7,"Gabon":8,"Gambia":8,"Georgia":8,"Germany":5,"Ghana":8,"Gibraltar":8,"Greece":6,"Greenland":8,"Grenada":7,"Guadeloupe":7,"Guatemala":7,"Guernsey":6,"Guinea":8,"Guinea-Bissau":8,"Guyana":7,"Haiti":7,"Honduras":7,"Hong Kong":2,"Hungary":6,"Iceland":6,"India":3,"Indonesia":3,"Iran, Islamic Republic of":8,"Iraq":8,"Ireland":6,"Isle of Man":6,"Israel":8,"Italy":6,"Jamaica":7,"Japan":1,"Jersey":6,"Jordan":8,"Kazakhstan":8,"Kenya":8,"Kiribati":7,"Kosovo":6,"Kuwait":8,"Kyrgyzstan":8,"Laos":3,"Latvia":6,"Lebanon":8,"Lesotho":8,"Liberia":8,"Libya":8,"Liechtenstein":6,"Lithuania":6,"Luxembourg":6,"Macau":3,"Madagascar":8,"Malawi":8,"Malaysia":3,"Maldives":3,"Mali":8,"Malta":6,"Marshall Islands":3,"Martinique":7,"Mauritania":8,"Mauritius":8,"Mayotte":8,"Mexico":7,"Micronesia":3,"Moldova, Republic of":6,"Monaco":6,"Mongolia":2,"Montenegro":6,"Montserrat":7,"Morocco":8,"Mozambique":8,"Myanmar":3,"Namibia":8,"Nauru":3,"Nepal":3,"Netherlands":6,"New Caledonia":3,"New Zealand":3,"Nicaragua":7,"Niger":8,"Nigeria":8,"Niue":7,"Norfolk Island":3,"North Macedonia":6,"Norway":6,"Oman":8,"Pakistan":3,"Palau":3,"Palestinian Territory, Occupied":8,"Panama":7,"Papua New Guinea":3,"Paraguay":7,"Peru":7,"Philippines":3,"Pitcairn":7,"Poland":6,"Portugal":6,"Qatar":8,"Reunion":8,"Romania":6,"Russian Federation":8,"Rwanda":8,"Saint Barthelemy":7,"Saint Helena, Ascension and Tristan da Cunha":8,"Saint Kitts and Nevis":7,"Saint Lucia":7,"Saint Martin (French)":7,"Saint Pierre and Miquelon":7,"Saint Vincent and the Grenadines":7,"Samoa":7,"San Marino":6,"Sao Tome and Principe":8,"Saudi Arabia":8,"Senegal":8,"Serbia":6,"Seychelles":8,"Sierra Leone":8,"Singapore":3,"Sint Maarten (Dutch)":7,"Slovakia":6,"Slovenia":6,"Solomon Islands":3,"Somalia":8,"South Africa":8,"South Georgia and the South Sandwich Islands":7,"South Korea":2,"South Sudan":8,"Spain":6,"Sri Lanka":3,"Sudan":8,"Suriname":7,"Svalbard and Jan Mayen":8,"Sweden":6,"Switzerland":5,"Syrian Arab Republic":8,"Taiwan":2,"Tajikistan":8,"Tanzania, United Republic of":8,"Thailand":3,"Timor-Leste":3,"Togo":8,"Tokelau":7,"Tonga":3,"Trinidad and Tobago":7,"Tunisia":8,"Turkiye":8,"Turkmenistan":8,"Turks and Caicos Islands":7,"Tuvalu":3,"Uganda":8,"Ukraine":8,"United Arab Emirates":8,"United Kingdom":6,"Uruguay":7,"Uzbekistan":8,"Vanuatu":3,"Vatican City":6,"Venezuela":7,"Vietnam":3,"Wallis and Futuna":3,"Western Sahara":8,"Yemen":8,"Zambia":8,"Zimbabwe":8};
  function table(country){
    if(country==="South Korea") return "kr";
    var g=COUNTRIES[country];
    if(g===1||g===2||g===3) return "asia";
    if(g===5||g===6||g===9) return "eu";
    if(g===8) return "mea";
    if(g===7) return "am";
    return null;
  }
  // Office contact
  var OFFICE = {am:"info@globalinternships.com",eu:"info@intraxeurope.com",mea:"info@intraxeurope.com",asia:"intrax@intraxjp.com",kr:"intrax@intraxkorea.kr"};
  var MIN=6, MAX=12;
  /* ===== END DATA ===== */

  var root=document.getElementById("igiPh");
  var input=root.querySelector("#phCountry"), list=root.querySelector("#phList");
  var range=root.querySelector("#phMonths"), mVal=root.querySelector("#phMonthsVal");
  var result=root.querySelector("#phResult");
  var contact=root.querySelector("#phContact"), contactTo=root.querySelector("#phContactTo");
  var clearBtn=root.querySelector("#phClear"), minus=root.querySelector("#phMinus"), plus=root.querySelector("#phPlus");
  var bar=root.querySelector("#phBar"), barPrice=root.querySelector("#phBarPrice"), barLabel=root.querySelector("#phBarLabel");
  var panel=root.querySelector("#phResultPanel"), panelVisible=false;
  var names=Object.keys(COUNTRIES).sort(function(a,b){return a.localeCompare(b)});
  var country=null, active=-1;

  function fmt(n,cur){var s=Math.round(n).toLocaleString("en-US");return cur==="EUR"?"€"+s:"$"+s}
  function curName(c){return c==="EUR"?"euros":"U.S. dollars"}
  function monthsTxt(m){return m+" months"}

  // Country combobox
  function renderList(q){
    q=q.trim().toLowerCase();
    var m=names.filter(function(n){return n.toLowerCase().indexOf(q)!==-1});
    m.sort(function(a,b){var as=a.toLowerCase().indexOf(q)===0,bs=b.toLowerCase().indexOf(q)===0;return as===bs?0:as?-1:1});
    list.innerHTML="";
    if(!m.length){list.innerHTML='<li class="ic-empty">No matching country</li>'}
    m.slice(0,60).forEach(function(n,i){
      var li=document.createElement("li");
      li.textContent=n; li.id="phOpt"+i; li.setAttribute("role","option");
      li.addEventListener("mousedown",function(e){e.preventDefault();choose(n)});
      list.appendChild(li);
    });
    active=-1; list.hidden=false; input.setAttribute("aria-expanded","true");
  }
  function closeList(){list.hidden=true;input.setAttribute("aria-expanded","false");input.removeAttribute("aria-activedescendant")}
  function choose(n){country=n;input.value=n;closeList();update();if(window.matchMedia("(max-width:760px)").matches)input.blur()}
  function move(d){
    var items=list.querySelectorAll("li[role=option]"); if(!items.length) return;
    active=(active+d+items.length)%items.length;
    items.forEach(function(li,i){li.setAttribute("aria-selected",i===active?"true":"false")});
    items[active].scrollIntoView({block:"nearest"});
    input.setAttribute("aria-activedescendant",items[active].id);
  }
  input.addEventListener("input",function(){country=null;renderList(input.value);update()});
  input.addEventListener("focus",function(){renderList(input.value)});
  input.addEventListener("blur",function(){
    setTimeout(closeList,100);
    var exact=names.filter(function(n){return n.toLowerCase()===input.value.trim().toLowerCase()})[0];
    if(exact&&!country) choose(exact);
  });
  input.addEventListener("keydown",function(e){
    if(e.key==="ArrowDown"){e.preventDefault();if(list.hidden)renderList(input.value);move(1)}
    else if(e.key==="ArrowUp"){e.preventDefault();move(-1)}
    else if(e.key==="Enter"){var items=list.querySelectorAll("li[role=option]");if(!list.hidden&&items.length){e.preventDefault();choose(items[active<0?0:active].textContent)}}
    else if(e.key==="Escape"){closeList()}
  });

  range.addEventListener("input",update);
  function step(d){range.value=Math.min(MAX,Math.max(MIN,+range.value+d));update()}
  minus.addEventListener("click",function(){step(-1)});
  plus.addEventListener("click",function(){step(1)});
  clearBtn.addEventListener("click",function(){input.value="";country=null;update();input.focus()});
  root.querySelector("#phBarBtn").addEventListener("click",function(){
    panel.scrollIntoView({behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth",block:"start"});
  });
  if("IntersectionObserver" in window){
    new IntersectionObserver(function(es){panelVisible=es[0].isIntersecting;syncBar()},{threshold:0.15}).observe(panel);
  }
  var barText="";
  function syncBar(){bar.classList.toggle("ic-bar-hide",!barText||panelVisible)}
  function setBar(label,txt){barLabel.textContent=label;barPrice.textContent=txt||"";barText=txt||"";syncBar()}

  // Prefilled "Have questions?" email
  function setContact(m,t,totalTxt){
    var to=t?OFFICE[t]:"info@globalinternships.com";
    var subj="IGI Premium Hospitality quote request: "+(country||"Country not selected")+", "+monthsTxt(m);
    var lines=["Hello,","",
      "I used the Premium Hospitality cost calculator on globalinternships.com and have a question.","",
      "My selections:",
      "Program: Premium Hospitality",
      "Country of citizenship: "+(country||"Not selected"),
      "Length of stay: "+monthsTxt(m),
      "Total shown: "+(totalTxt||"Not available"),"",
      "My question:","[Type your question here]","",
      "Name:","Phone (optional):"];
    contact.href="mailto:"+to+"?subject="+encodeURIComponent(subj)+"&body="+encodeURIComponent(lines.join("\r\n"));
    contactTo.textContent=to;
  }

  function update(){
    var m=+range.value;
    mVal.textContent=monthsTxt(m);
    range.setAttribute("aria-valuetext",monthsTxt(m));
    range.style.setProperty("--fill",((m-MIN)/(MAX-MIN)*100)+"%");
    minus.disabled=m<=MIN; plus.disabled=m>=MAX;
    clearBtn.hidden=!input.value;

    var t=country?table(country):null;
    if(!country){result.innerHTML='<p class="ic-r-empty">Choose your country to see your price.</p>';setContact(m,null,null);setBar("","");return}
    if(!t){
      result.innerHTML='<p class="ic-r-empty"></p>';
      result.firstChild.textContent="Online pricing is not available for "+country+" yet. Contact us and we will send you a quote.";
      setContact(m,null,null);setBar("","");return;
    }
    var info=PH[t], total=fmt(info.prices[m],info.cur);
    result.innerHTML=
      '<p class="ic-r-label">Your total for '+monthsTxt(m)+'</p>'+
      '<p class="ic-r-price">'+total+'</p>'+
      '<p class="ic-r-cur">Priced in '+curName(info.cur)+'</p>'+
      '<p class="ic-r-inc"><strong>Premium Hospitality includes</strong>J-1 visa sponsorship plus help securing a hospitality internship or trainee position.</p>';
    setContact(m,t,total);
    setBar("Your total for "+monthsTxt(m),total);
  }
  update();
})();
-----