URL: https://www.globalinternships.com/how-it-works/pricing
Fetched: 2026-12-05
HTTP: 200
Note: inline JavaScript data behind the 2027 fee calculator, extracted verbatim (not executed). Pricing groups by country; TIERS = total programme cost for months 1..18 in the group currency.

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

  

--- lines referencing insurance flag ---
f.parentNode.insertBefore(j,f)
    var inc=info.ins
</svg></div></a><a href="https://www.instagram.com/intraxglobal/" target="_blank" class="footer5_social-link w-inline-block"><div class="icon-embed-xsmall-4 w-embed" data-wg-notranslate=""><svg width="100%" height="100%" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">

--- strings mentioning insurance/includes ---
"><strong>Premium Hospitality includes</strong>J-1 visa sponsorship plus help securing a hospitality internship or trainee position.</p>';
    setContact(m,t,total);
    setBar("
"><strong>Program fee includes</strong>'+inc+'</p>';
    setContact(m,g,picked,totalTxt);
    setBar("
"Application fee, J-1 visa services, SEVIS fee, and support during your program. Health insurance is not included."
"Application fee, J-1 visa services, SEVIS fee, health insurance, and support during your program."
"DS-2019 form for a dependent (spouse or child) plus the required J-2 insurance for the length of your program."
"J-1 visa sponsorship services for interns and trainees seeking U.S. work experience, including visa documentation, SEVIS fee payment, travel health insurance, and 24/7 emergency support."
