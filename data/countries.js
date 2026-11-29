// =====================================================================
//  MODERN WORLD DATABASE  (start date: 28 Nov 2026)
//  Leaders verified where possible against news up to Nov 2026.
//  Edit freely: ISO3;ISO2;Name;Gov;HeadOfState;HeadOfGov;Pop(M);GDP($B);ActiveMil(k);Nukes;Blocs;Color;Officials
//  Gov codes: PRES presidential rep, SEMI semi-presidential, PARL parliamentary rep, CMON constitutional monarchy,
//  AMON absolute monarchy, THEO theocracy, ONEP one-party state, JUNT military junta, DICT authoritarian,
//  TRAN transitional, TERR dependent territory, FED federal republic
// =====================================================================
window.COUNTRY_TABLE = `
USA;us;United States;PRES;President Donald Trump;President Donald Trump;342;31200;1330;5177;NATO,G7,G20,QUAD,AUKUS;#3b6fd4;Vice President:JD Vance|Secretary of State:Marco Rubio|Secretary of War:Pete Hegseth|Treasury Secretary:Scott Bessent|Chairman Joint Chiefs:Gen. Dan Caine|Director of National Intelligence:Tulsi Gabbard|CIA Director:John Ratcliffe|Chief of Staff:Susie Wiles|Fed Chair:Kevin Warsh
CHN;cn;China;ONEP;President Xi Jinping;Premier Li Qiang;1408;20300;2035;600;SCO,BRICS,G20;#c8302c;General Secretary:Xi Jinping|Vice President:Han Zheng|Foreign Minister:Wang Yi|Defense Minister:Adm. Dong Jun|Finance Minister:Lan Fo'an
RUS;ru;Russia;SEMI;President Vladimir Putin;PM Mikhail Mishustin;144;2200;1320;5459;CSTO,SCO,BRICS,G20;#4f7d3a;Foreign Minister:Sergey Lavrov|Defense Minister:Andrei Belousov|Chief of General Staff:Gen. Valery Gerasimov|Security Council Secretary:Sergei Shoigu|Central Bank:Elvira Nabiullina
IND;in;India;PARL;President Droupadi Murmu;PM Narendra Modi;1460;4300;1475;180;QUAD,BRICS,SCO,G20;#e0892f;Vice President:C.P. Radhakrishnan|External Affairs:S. Jaishankar|Defence Minister:Rajnath Singh|Home Minister:Amit Shah|Finance Minister:Nirmala Sitharaman|National Security Adviser:Ajit Doval
GBR;gb;United Kingdom;CMON;King Charles III;PM Andy Burnham;69.5;3900;138;225;NATO,G7,G20,AUKUS;#c43b3b;Chief of Defence Staff:ACM Sir Richard Knighton|Governor of Bank of England:Andrew Bailey
FRA;fr;France;SEMI;President Emmanuel Macron;PM Sébastien Lecornu;68.6;3400;205;290;NATO,EU,G7,G20;#3d5fa8;Foreign Minister:Jean-Noël Barrot|Armed Forces Minister:Catherine Vautrin|Economy Minister:Roland Lescure|Chief of Defence Staff:Gen. Fabien Mandon
DEU;de;Germany;FED;President Frank-Walter Steinmeier;Chancellor Friedrich Merz;83.5;5000;182;0;NATO,EU,G7,G20;#6e6e6e;Vice Chancellor:Lars Klingbeil|Foreign Minister:Johann Wadephul|Defence Minister:Boris Pistorius|Interior Minister:Alexander Dobrindt
JPN;jp;Japan;CMON;Emperor Naruhito;PM Sanae Takaichi;123;4300;247;0;G7,G20,QUAD;#e8e0d0;Foreign Minister:Toshimitsu Motegi|Defense Minister:Shinjiro Koizumi|Chief Cabinet Secretary:Minoru Kihara
ITA;it;Italy;PARL;President Sergio Mattarella;PM Giorgia Meloni;58.9;2500;165;0;NATO,EU,G7,G20;#3f9a53;Foreign Minister:Antonio Tajani|Defence Minister:Guido Crosetto|Economy Minister:Giancarlo Giorgetti
CAN;ca;Canada;CMON;King Charles III;PM Mark Carney;41.6;2300;68;0;NATO,G7,G20;#d14d4d;Governor General:Louise Arbour|Foreign Minister:Anita Anand|Defence Minister:David McGuinty|Finance Minister:François-Philippe Champagne
BRA;br;Brazil;PRES;President Luiz Inácio Lula da Silva;President Luiz Inácio Lula da Silva;213;2400;366;0;BRICS,MERCOSUR,G20;#2f9e44;Vice President:Geraldo Alckmin|Foreign Minister:Mauro Vieira|Defence Minister:José Múcio|Finance Minister:Fernando Haddad
KOR;kr;South Korea;PRES;President Lee Jae-myung;PM Han Seong-sook;51.6;1900;450;0;G20;#4a7fc0;Foreign Minister:Cho Hyun|Defense Minister:Ahn Gyu-back
AUS;au;Australia;CMON;King Charles III;PM Anthony Albanese;27.6;1850;60;0;AUKUS,QUAD,G20;#2d8c7d;Governor-General:Sam Mostyn|Foreign Minister:Penny Wong|Defence Minister:Richard Marles|Treasurer:Jim Chalmers
ESP;es;Spain;CMON;King Felipe VI;PM Pedro Sánchez;49.3;1900;122;0;NATO,EU;#e2b53a;Foreign Minister:José Manuel Albares|Defence Minister:Margarita Robles
MEX;mx;Mexico;PRES;President Claudia Sheinbaum;President Claudia Sheinbaum;132;1900;260;0;G20;#3b8a57;Security Secretary:Omar García Harfuch|Defense Secretary:Gen. Ricardo Trevilla Trejo
IDN;id;Indonesia;PRES;President Prabowo Subianto;President Prabowo Subianto;285;1500;400;0;ASEAN,G20,BRICS;#c94f4f;Vice President:Gibran Rakabuming Raka|Foreign Minister:Sugiono
TUR;tr;Türkiye;PRES;President Recep Tayyip Erdoğan;President Recep Tayyip Erdoğan;86;1500;355;0;NATO,G20;#b8323a;Vice President:Cevdet Yılmaz|Foreign Minister:Hakan Fidan|Defence Minister:Yaşar Güler|Intelligence Chief:İbrahim Kalın
SAU;sa;Saudi Arabia;AMON;King Salman bin Abdulaziz;Crown Prince & PM Mohammed bin Salman;35;1150;257;0;GCC,AL,G20;#2b7a3d;Foreign Minister:Prince Faisal bin Farhan|Defence Minister:Prince Khalid bin Salman|Energy Minister:Prince Abdulaziz bin Salman
NLD;nl;Netherlands;CMON;King Willem-Alexander;PM Rob Jetten;18.1;1300;42;0;NATO,EU;#e07a2c;Foreign Minister:Tom Berendsen|Defence Minister:Dilan Yeşilgöz-Zegerius|Finance Minister:Eelco Heinen
CHE;ch;Switzerland;FED;Federal President Guy Parmelin;Federal Council;9;1000;20;0;;#c83c3c;
POL;pl;Poland;PARL;President Karol Nawrocki;PM Donald Tusk;37.4;1000;216;0;NATO,EU;#d0575c;Foreign Minister:Radosław Sikorski|Defence Minister:Władysław Kosiniak-Kamysz
TWN;tw;Taiwan;SEMI;President Lai Ching-te;Premier Cho Jung-tai;23.3;850;169;0;;#3f7a8c;Vice President:Hsiao Bi-khim|Foreign Minister:Lin Chia-lung|Defense Minister:Wellington Koo
BEL;be;Belgium;CMON;King Philippe;PM Bart De Wever;11.9;700;24;0;NATO,EU;#c9a43a;Foreign Minister:Maxime Prévot|Defence Minister:Theo Francken
SWE;se;Sweden;CMON;King Carl XVI Gustaf;PM Magdalena Andersson;10.6;650;24;0;NATO,EU;#3f6fb0;
IRL;ie;Ireland;PARL;President Catherine Connolly;Taoiseach Micheál Martin;5.4;620;8;0;EU;#3e9a5a;Tánaiste:Simon Harris
ARG;ar;Argentina;PRES;President Javier Milei;President Javier Milei;46;680;72;0;MERCOSUR,G20;#79b4e0;Foreign Minister:Pablo Quirno|Chief of Cabinet:Manuel Adorni|Economy Minister:Luis Caputo
ISR;il;Israel;PARL;President Isaac Herzog;Caretaker PM Benjamin Netanyahu;10;600;170;90;;#4d7cd1;Foreign Minister:Gideon Sa'ar|Defense Minister:Israel Katz|IDF Chief of Staff:Lt. Gen. Eyal Zamir|Opposition Leader:Gadi Eisenkot
ARE;ae;United Arab Emirates;AMON;President Mohamed bin Zayed;VP & PM Mohammed bin Rashid;11;570;63;0;GCC,AL,BRICS;#3a8f5d;National Security Adviser:Sheikh Tahnoun bin Zayed
THA;th;Thailand;CMON;King Maha Vajiralongkorn;PM Anutin Charnvirakul;71.6;560;360;0;ASEAN;#7a5fb0;
AUT;at;Austria;PARL;President Alexander Van der Bellen;Chancellor Christian Stocker;9.2;560;23;0;EU;#cf4a4a;
NOR;no;Norway;CMON;King Harald V;PM Jonas Gahr Støre;5.6;520;25;0;NATO;#b0453f;Finance Minister:Jens Stoltenberg
SGP;sg;Singapore;PARL;President Tharman Shanmugaratnam;PM Lawrence Wong;6;570;51;0;ASEAN;#d24f4f;
PHL;ph;Philippines;PRES;President Ferdinand Marcos Jr.;President Ferdinand Marcos Jr.;116;500;150;0;ASEAN;#3b6ec2;Vice President:Sara Duterte
VNM;vn;Vietnam;ONEP;President & General Secretary Tô Lâm;PM Lê Minh Hưng;101;520;482;0;ASEAN;#c9403a;
MYS;my;Malaysia;CMON;King Sultan Ibrahim;PM Anwar Ibrahim;35;480;113;0;ASEAN;#d9b43a;
BGD;bd;Bangladesh;PARL;President Mirza Fakhrul Islam Alamgir;PM Tarique Rahman;175;480;163;0;;#2e8a5e;
IRN;ir;Iran;THEO;Supreme Leader Mojtaba Khamenei;President Masoud Pezeshkian;92;400;610;0;SCO,BRICS;#3f8f4f;Foreign Minister:Abbas Araghchi|Parliament Speaker:Mohammad Bagher Ghalibaf
DNK;dk;Denmark;CMON;King Frederik X;PM Mette Frederiksen;6;450;15;0;NATO,EU;#c94545;Foreign Minister:Lars Løkke Rasmussen|Defence Minister:Troels Lund Poulsen
COL;co;Colombia;PRES;President Abelardo de la Espriella;President Abelardo de la Espriella;53;430;293;0;;#e8c33a;
HKG;hk;Hong Kong;TERR;Chief Executive John Lee;Chief Executive John Lee;7.5;420;0;0;;#c8302c;
ZAF;za;South Africa;PRES;President Cyril Ramaphosa;President Cyril Ramaphosa;64;430;74;0;BRICS,AU,G20;#3a8a4a;Deputy President:Paul Mashatile|Foreign Minister:Ronald Lamola
EGY;eg;Egypt;PRES;President Abdel Fattah el-Sisi;PM Mostafa Madbouly;118;390;440;0;AL,AU,BRICS;#c9a85a;Foreign Minister:Badr Abdelatty
PAK;pk;Pakistan;PARL;President Asif Ali Zardari;PM Shehbaz Sharif;255;410;660;170;SCO;#2d7a3d;Chief of Defence Forces:Field Marshal Asim Munir|Foreign Minister:Ishaq Dar|Defence Minister:Khawaja Asif
CHL;cl;Chile;PRES;President José Antonio Kast;President José Antonio Kast;19.8;360;68;0;;#c84848;
FIN;fi;Finland;SEMI;President Alexander Stubb;PM Petteri Orpo;5.6;310;24;0;NATO,EU;#e8e8f0;
ROU;ro;Romania;SEMI;President Nicușor Dan;PM Ilie Bolojan;19;420;70;0;NATO,EU;#d2b23a;
CZE;cz;Czech Republic;PARL;President Petr Pavel;PM Andrej Babiš;10.9;370;27;0;NATO,EU;#3a68a8;
PRT;pt;Portugal;SEMI;President António José Seguro;PM Luís Montenegro;10.4;320;26;0;NATO,EU;#2f8a4a;
NZL;nz;New Zealand;CMON;King Charles III;Caretaker PM Christopher Luxon;5.3;270;9;0;;#2a2a2a;
PER;pe;Peru;PRES;President Keiko Fujimori;President Keiko Fujimori;34.6;300;81;0;;#c94040;
IRQ;iq;Iraq;PARL;President Abdul Latif Rashid;PM Mohammed Shia al-Sudani;46.5;270;193;0;AL;#5a8a3a;
GRC;gr;Greece;PARL;President Konstantinos Tasoulas;PM Kyriakos Mitsotakis;10.3;270;142;0;NATO,EU;#5d8ccf;
KAZ;kz;Kazakhstan;PRES;President Kassym-Jomart Tokayev;PM Olzhas Bektenov;20.5;300;39;0;CSTO,SCO;#3fa0c0;
QAT;qa;Qatar;AMON;Emir Tamim bin Hamad Al Thani;PM Mohammed bin Abdulrahman Al Thani;3.1;230;16;0;GCC,AL;#7a2a3a;
HUN;hu;Hungary;PARL;President Tamás Sulyok;PM Péter Magyar;9.5;240;32;0;NATO,EU;#4f8f4a;Foreign Minister:Anita Orbán
UKR;ua;Ukraine;SEMI;President Volodymyr Zelenskyy;PM Serhii Koretskyi;37;210;900;0;;#e0c84a;Foreign Minister:Andrii Sybiha|Commander-in-Chief:Gen. Oleksandr Syrskyi|Head of Military Intelligence:Lt. Gen. Kyrylo Budanov
DZA;dz;Algeria;PRES;President Abdelmadjid Tebboune;PM Sifi Ghrieb;47.4;270;139;0;AL,AU;#3a7a4a;
MAR;ma;Morocco;CMON;King Mohammed VI;Head of Govt Fatima Ezzahra El Mansouri;38;170;196;0;AL;#a83a3a;
NGA;ng;Nigeria;PRES;President Bola Tinubu;President Bola Tinubu;237;290;143;0;AU;#3a9a5a;Vice President:Kashim Shettima
KWT;kw;Kuwait;AMON;Emir Mishal Al-Ahmad Al-Jaber Al-Sabah;PM Ahmad Al-Abdullah Al-Sabah;5;165;17;0;GCC,AL;#4a8a5a;
ETH;et;Ethiopia;PARL;President Taye Atske Selassie;PM Abiy Ahmed;135;140;162;0;AU,BRICS;#5a9a3a;
KEN;ke;Kenya;PRES;President William Ruto;President William Ruto;57;135;24;0;AU;#9a3a3a;
DOM;do;Dominican Republic;PRES;President Luis Abinader;President Luis Abinader;11.5;135;56;0;;#3a5aa8;
ECU;ec;Ecuador;PRES;President Daniel Noboa;President Daniel Noboa;18.3;130;41;0;;#d8c03a;
LKA;lk;Sri Lanka;PRES;President Anura Kumara Dissanayake;PM Harini Amarasuriya;22;95;255;0;;#c97a2a;
SVK;sk;Slovakia;PARL;President Peter Pellegrini;PM Robert Fico;5.4;150;17;0;NATO,EU;#4a6ab0;
GTM;gt;Guatemala;PRES;President Bernardo Arévalo;President Bernardo Arévalo;18.7;120;18;0;;#5a9ad0;
BGR;bg;Bulgaria;PARL;President Iliana Iotova;PM Rumen Radev;6.4;125;37;0;NATO,EU;#3f8a5a;
OMN;om;Oman;AMON;Sultan Haitham bin Tariq;Sultan Haitham bin Tariq;5.3;110;43;0;GCC,AL;#b03a3a;
UZB;uz;Uzbekistan;PRES;President Shavkat Mirziyoyev;PM Abdulla Aripov;37.5;125;48;0;SCO;#3a9ac0;
VEN;ve;Venezuela;TRAN;Acting President Delcy Rodríguez;Acting President Delcy Rodríguez;28.5;95;123;0;;#d8b23a;National Assembly President:Jorge Rodríguez|Interior Minister:Diosdado Cabello|Defence Minister:Gen. Vladimir Padrino López|Opposition Leader:María Corina Machado
LUX;lu;Luxembourg;CMON;Grand Duke Guillaume;PM Luc Frieden;0.68;95;1;0;NATO,EU;#5ab0d0;
CRI;cr;Costa Rica;PRES;President Laura Fernández;President Laura Fernández;5.2;100;0;0;;#3a5ab0;
PAN;pa;Panama;PRES;President José Raúl Mulino;President José Raúl Mulino;4.6;95;0;0;;#c84a4a;
HRV;hr;Croatia;PARL;President Zoran Milanović;PM Andrej Plenković;3.8;100;15;0;NATO,EU;#c84a5a;
SRB;rs;Serbia;PARL;Acting President Aleksandar Čupić;Caretaker PM Đuro Macut;6.6;95;28;0;;#9a3a4a;Former President:Aleksandar Vučić
LTU;lt;Lithuania;SEMI;President Gitanas Nausėda;PM Inga Ruginienė;2.9;90;23;0;NATO,EU;#c8a83a;
CIV;ci;Ivory Coast;PRES;President Alassane Ouattara;PM Robert Beugré Mambé;32;95;27;0;AU;#e08a3a;
TZA;tz;Tanzania;PRES;President Samia Suluhu Hassan;President Samia Suluhu Hassan;70;90;27;0;AU;#3a9a7a;
TKM;tm;Turkmenistan;DICT;President Serdar Berdimuhamedow;President Serdar Berdimuhamedow;7.5;90;36;0;;#3a8a5a;
SVN;si;Slovenia;PARL;President Nataša Pirc Musar;PM Janez Janša;2.1;80;7;0;NATO,EU;#4a7ab0;
URY;uy;Uruguay;PRES;President Yamandú Orsi;President Yamandú Orsi;3.4;85;22;0;MERCOSUR;#6aa0d8;
GHA;gh;Ghana;PRES;President John Mahama;President John Mahama;35;90;16;0;AU;#d8a83a;
AZE;az;Azerbaijan;PRES;President Ilham Aliyev;PM Ali Asadov;10.2;80;64;0;;#3a8ab0;
COD;cd;DR Congo;SEMI;President Félix Tshisekedi;PM Judith Suminwa;112;80;134;0;AU;#4a9ad8;
BLR;by;Belarus;DICT;President Alexander Lukashenko;PM Alexander Turchin;9.1;75;48;0;CSTO,SCO;#7a9a3a;
MMR;mm;Myanmar;JUNT;President Min Aung Hlaing;President Min Aung Hlaing;55;70;150;0;ASEAN;#b0a03a;
JOR;jo;Jordan;CMON;King Abdullah II;PM Jafar Hassan;11.6;56;100;0;AL;#5a7a3a;
UGA;ug;Uganda;PRES;President Yoweri Museveni;PM Robinah Nabbanja;51;60;45;0;AU;#b08a3a;
CMR;cm;Cameroon;PRES;President Paul Biya;PM Joseph Dion Ngute;30;55;25;0;AU;#3a9a4a;
TUN;tn;Tunisia;PRES;President Kais Saied;PM Sara Zaafrani Zenzri;12.3;55;36;0;AL,AU;#c83a3a;
BOL;bo;Bolivia;PRES;President Rodrigo Paz;President Rodrigo Paz;12.6;55;34;0;MERCOSUR;#4a9a4a;
BHR;bh;Bahrain;CMON;King Hamad bin Isa Al Khalifa;Crown Prince Salman bin Hamad;1.6;48;8;0;GCC,AL;#b03a4a;
LBY;ly;Libya;TRAN;Presidential Council Chair Mohamed al-Menfi;PM Abdul Hamid Dbeibah;7.4;48;30;0;AL,AU;#3a3a3a;Eastern Commander:Field Marshal Khalifa Haftar
PRY;py;Paraguay;PRES;President Santiago Peña;President Santiago Peña;7;48;14;0;MERCOSUR;#5a7ab0;
LVA;lv;Latvia;PARL;President Edgars Rinkēvičs;PM Evika Siliņa;1.8;48;9;0;NATO,EU;#9a3a3a;
EST;ee;Estonia;PARL;President Alar Karis;PM Kristen Michal;1.37;45;7;0;NATO,EU;#3a7ab0;
NPL;np;Nepal;PARL;President Ram Chandra Paudel;PM Balendra Shah;30;45;96;0;;#c84a5a;
KHM;kh;Cambodia;CMON;King Norodom Sihamoni;PM Hun Manet;17.6;50;124;0;ASEAN;#3a5aa8;
SLV;sv;El Salvador;PRES;President Nayib Bukele;President Nayib Bukele;6.4;37;25;0;;#3a6ac0;
HND;hn;Honduras;PRES;President Nasry Asfura;President Nasry Asfura;11;38;15;0;;#3a7ad0;
CYP;cy;Cyprus;PRES;President Nikos Christodoulides;President Nikos Christodoulides;1.4;38;12;0;EU;#d8a03a;
ISL;is;Iceland;PARL;President Halla Tómasdóttir;PM Kristrún Frostadóttir;0.39;35;0;0;NATO;#5a7ad0;
SEN;sn;Senegal;SEMI;President Bassirou Diomaye Faye;PM Ousmane Sonko;19;35;14;0;AU;#3a9a5a;
ZMB;zm;Zambia;PRES;President Hakainde Hichilema;President Hakainde Hichilema;21;30;16;0;AU;#3a8a3a;
ZWE;zw;Zimbabwe;PRES;President Emmerson Mnangagwa;President Emmerson Mnangagwa;17;45;30;0;AU;#c8a83a;
GEO;ge;Georgia;PARL;President Mikheil Kavelashvili;PM Irakli Kobakhidze;3.7;35;20;0;;#d84a4a;
SDN;sd;Sudan;JUNT;Sovereignty Council Chair Gen. Abdel Fattah al-Burhan;PM Kamil Idris;51;30;100;0;AL,AU;#5a5a3a;
BIH;ba;Bosnia and Herzegovina;PARL;Presidency (Bećirović, Komšić, Cvijanović);Chair of Council Borjana Krišto;3.2;30;11;0;;#3a5ab0;
ALB;al;Albania;PARL;President Bajram Begaj;PM Edi Rama;2.7;28;7;0;NATO;#b03a3a;
PNG;pg;Papua New Guinea;CMON;King Charles III;PM James Marape;10.5;33;4;0;;#c8a03a;
MLT;mt;Malta;PARL;President Myriam Spiteri Debono;PM Robert Abela;0.56;26;2;0;EU;#c84a4a;
ARM;am;Armenia;PARL;President Vahagn Khachaturyan;PM Nikol Pashinyan;3;27;43;0;;#d88a3a;
MNG;mn;Mongolia;SEMI;Acting President Sandagiin Byambatsogt;PM Gombojav Zandanshatar;3.5;25;10;0;;#c84a3a;
MKD;mk;North Macedonia;PARL;President Gordana Siljanovska-Davkova;PM Hristijan Mickoski;1.8;17;8;0;NATO;#d8b03a;
MOZ;mz;Mozambique;PRES;President Daniel Chapo;PM Maria Benvinda Levi;35;23;11;0;AU;#3a8a5a;
GAB;ga;Gabon;PRES;President Brice Oligui Nguema;President Brice Oligui Nguema;2.5;22;5;0;AU;#3a9a5a;
JAM;jm;Jamaica;CMON;King Charles III;PM Andrew Holness;2.8;21;6;0;;#d8c03a;
MLI;ml;Mali;JUNT;Gen. Assimi Goïta;PM Gen. Abdoulaye Maïga;24;22;40;0;AES;#c8a03a;
BFA;bf;Burkina Faso;JUNT;Capt. Ibrahim Traoré;PM Rimtalba Ouédraogo;24;22;12;0;AES;#c84a3a;
NIC;ni;Nicaragua;DICT;Co-Presidents Daniel Ortega & Rosario Murillo;Co-Presidents Daniel Ortega & Rosario Murillo;7;19;12;0;;#3a6ab0;
NAM;na;Namibia;PRES;President Netumbo Nandi-Ndaitwah;PM Elijah Ngurare;3.1;14;10;0;AU;#3a6ab0;
BWA;bw;Botswana;PRES;President Duma Boko;President Duma Boko;2.5;20;9;0;AU;#6ab0d8;
GIN;gn;Guinea;PRES;President Mamadi Doumbouya;PM Amadou Oury Bah;14.9;26;10;0;AU;#c84a4a;
BEN;bj;Benin;PRES;President Romuald Wadagni;President Romuald Wadagni;14.8;23;7;0;AU;#3a9a4a;
MDG;mg;Madagascar;JUNT;Col. Michael Randrianirina;PM Herintsalama Rajaonarivelo;32;18;13;0;AU;#c84a4a;
HTI;ht;Haiti;TRAN;Transitional Leadership;PM Alix Didier Fils-Aimé;12;25;1;0;;#3a4ab0;
TCD;td;Chad;PRES;President Mahamat Idriss Déby;PM Allamaye Halina;20;20;33;0;AU;#d8c03a;
NER;ne;Niger;JUNT;Gen. Abdourahamane Tchiani;PM Ali Lamine Zeine;28;20;10;0;AES;#e08a3a;
KGZ;kg;Kyrgyzstan;PRES;President Sadyr Japarov;Chairman of Cabinet Adylbek Kasymaliev;7.3;17;11;0;CSTO,SCO;#c84a3a;
TJK;tj;Tajikistan;DICT;President Emomali Rahmon;PM Kokhir Rasulzoda;10.6;15;9;0;CSTO,SCO;#3a9a5a;
LAO;la;Laos;ONEP;President Thongloun Sisoulith;PM Sonexay Siphandone;7.8;16;29;0;ASEAN;#c84a4a;
BRN;bn;Brunei;AMON;Sultan Hassanal Bolkiah;Sultan Hassanal Bolkiah;0.46;16;7;0;ASEAN;#d8c03a;
RWA;rw;Rwanda;PRES;President Paul Kagame;PM Justin Nsengiyumva;14.5;15;33;0;AU;#3a9ad8;
MWI;mw;Malawi;PRES;President Peter Mutharika;President Peter Mutharika;22;12;11;0;AU;#3a3a3a;
MRT;mr;Mauritania;PRES;President Mohamed Ould Ghazouani;PM Mokhtar Ould Djay;5.2;11;16;0;AL,AU;#3a9a4a;
SOM;so;Somalia;PRES;President Hassan Sheikh Mohamud;PM Hamza Abdi Barre;19.6;12;15;0;AL,AU;#5a9ad8;
SOL;so;Somaliland;PRES;President Abdirahman Irro;President Abdirahman Irro;5.7;4;8;0;;#3a8a5a;
TGO;tg;Togo;PARL;President Jean-Lucien Savi de Tové;President of Council Faure Gnassingbé;9.5;10;9;0;AU;#3a8a4a;
SLE;sl;Sierra Leone;PRES;President Julius Maada Bio;President Julius Maada Bio;8.9;8;9;0;AU;#3a9a5a;
LBR;lr;Liberia;PRES;President Joseph Boakai;President Joseph Boakai;5.6;5;2;0;AU;#c84a4a;
BDI;bi;Burundi;PRES;President Évariste Ndayishimiye;PM Nestor Ntahontuye;14;3;30;0;AU;#c84a4a;
ERI;er;Eritrea;DICT;President Isaias Afwerki;President Isaias Afwerki;3.7;2.5;200;0;AU;#3a9a5a;
DJI;dj;Djibouti;PRES;President Ismaïl Omar Guelleh;PM Abdoulkader Kamil Mohamed;1.2;4.5;10;0;AL,AU;#6ab0d8;
CAF;cf;Central African Republic;PRES;President Faustin-Archange Touadéra;PM Félix Moloua;5.5;3;9;0;AU;#3a5ab0;
SSD;ss;South Sudan;PRES;President Salva Kiir Mayardit;President Salva Kiir Mayardit;12;4;53;0;AU;#3a3a8a;
COG;cg;Republic of the Congo;PRES;President Denis Sassou Nguesso;PM Anatole Collinet Makosso;6.3;16;10;0;AU;#3a9a4a;
GNQ;gq;Equatorial Guinea;DICT;President Teodoro Obiang;PM Manuela Roka Botey;1.9;13;2;0;AU;#3a9a5a;
AGO;ao;Angola;PRES;President João Lourenço;President João Lourenço;39;95;107;0;AU;#c83a3a;
LSO;ls;Lesotho;CMON;King Letsie III;PM Sam Matekane;2.3;2.4;2;0;AU;#3a6ab0;
SWZ;sz;Eswatini;AMON;King Mswati III;PM Russell Dlamini;1.2;5;3;0;AU;#3a5ab0;
GMB;gm;Gambia;PRES;President Adama Barrow;President Adama Barrow;2.8;2.6;1;0;AU;#c84a4a;
GNB;gw;Guinea-Bissau;JUNT;Gen. Horta N'Tam;PM Ilídio Vieira Té;2.2;2.2;4;0;AU;#c8a03a;
FJI;fj;Fiji;PARL;President Ratu Naiqama Lalabalavu;PM Sitiveni Rabuka;0.93;6;3;0;;#6ab0d8;
SLB;sb;Solomon Islands;CMON;King Charles III;PM Jeremiah Manele;0.75;2;0;0;;#3a7ab0;
VUT;vu;Vanuatu;PARL;President Nikenike Vurobaravu;PM Jotham Napat;0.33;1.2;0;0;;#3a9a4a;
TLS;tl;Timor-Leste;SEMI;President José Ramos-Horta;PM Xanana Gusmão;1.4;2.2;2;0;ASEAN;#c84a4a;
BTN;bt;Bhutan;CMON;King Jigme Khesar Namgyel Wangchuck;PM Tshering Tobgay;0.79;3.4;8;0;;#e08a3a;
GUY;gy;Guyana;PRES;President Irfaan Ali;PM Mark Phillips;0.83;28;5;0;;#3a9a4a;
SUR;sr;Suriname;PRES;President Jennifer Geerlings-Simons;President Jennifer Geerlings-Simons;0.64;4.5;2;0;;#3a8a4a;
TTO;tt;Trinidad and Tobago;PARL;President Christine Kangaloo;PM Kamla Persad-Bissessar;1.5;28;5;0;;#c83a3a;
BHS;bs;The Bahamas;CMON;King Charles III;PM Philip Davis;0.41;16;1;0;;#3ab0c0;
BLZ;bz;Belize;CMON;King Charles III;PM Johnny Briceño;0.42;3.5;1;0;;#3a6ab0;
CUB;cu;Cuba;ONEP;President Miguel Díaz-Canel;PM Manuel Marrero Cruz;10.9;35;50;0;;#3a5ab0;
PRK;kp;North Korea;ONEP;Supreme Leader Kim Jong Un;Premier Pak Thae Song;26.5;30;1320;50;;#9a2a3a;Foreign Minister:Choe Son Hui|Sister & Party Official:Kim Yo Jong
SYR;sy;Syria;TRAN;President Ahmed al-Sharaa;President Ahmed al-Sharaa;25;25;70;0;AL;#5a5a4a;Foreign Minister:Asaad al-Shaibani
LBN;lb;Lebanon;PARL;President Joseph Aoun;PM Nawaf Salam;5.8;25;80;0;AL;#3a9a5a;
YEM;ye;Yemen;TRAN;Presidential Leadership Council Chair Rashad al-Alimi;PM Salem bin Breik;35;19;40;0;AL;#9a3a3a;
AFG;af;Afghanistan;THEO;Supreme Leader Hibatullah Akhundzada;PM Mohammad Hasan Akhund;43;17;150;0;;#3a3a3a;Interior Minister:Sirajuddin Haqqani|Foreign Minister:Amir Khan Muttaqi
PSE;ps;Palestine;PARL;President Mahmoud Abbas;PM Mohammad Mustafa;5.5;17;0;0;AL;#3a8a3a;Vice President:Hussein al-Sheikh
MDA;md;Moldova;PARL;President Maia Sandu;PM Alexandru Munteanu;2.4;19;6;0;;#3a5ab0;
MNE;me;Montenegro;PARL;President Jakov Milatović;PM Milojko Spajić;0.62;8;2;0;NATO;#c8a03a;
XKX;xk;Kosovo;PARL;President Vjosa Osmani;PM Albin Kurti;1.6;12;5;0;;#3a5ab0;
NCY;cy;Northern Cyprus;PRES;President Tufan Erhürman;PM Ünal Üstel;0.4;5;3;0;;#c83a3a;
GRL;gl;Greenland;TERR;King Frederik X;Premier Jens-Frederik Nielsen;0.057;3.5;0;0;;#c94545;
PRI;pr;Puerto Rico;TERR;President Donald Trump;Governor Jenniffer González-Colón;3.2;125;0;0;;#3b6fd4;
ESH;eh;Western Sahara;TERR;King Mohammed VI;Disputed (Polisario: Brahim Ghali);0.6;1;0;0;;#a83a3a;
FLK;fk;Falkland Islands;TERR;King Charles III;Governor Alison Blake;0.004;0.3;0;0;;#c43b3b;
GUF;gf;French Guiana;TERR;President Emmanuel Macron;Prefect;0.3;5;0;0;;#3d5fa8;
NCL;nc;New Caledonia;TERR;President Emmanuel Macron;President of Govt Alcide Ponga;0.27;10;0;0;;#3d5fa8;
ATF;tf;French Southern Lands;TERR;President Emmanuel Macron;Administrator;0.0;0;0;0;;#3d5fa8;
BMU;bm;Bermuda;TERR;King Charles III;Premier David Burt;0.064;8;0;0;;#c43b3b;
ATA;aq;Antarctica;TERR;Antarctic Treaty System;None;0.0;0;0;0;;#e8eef5;
`;
// Territories start owned by their sovereign
window.TERRITORY_OWNER = {GRL:'DNK',PRI:'USA',ESH:'MAR',FLK:'GBR',GUF:'FRA',NCL:'FRA',ATF:'FRA',BMU:'GBR',HKG:'CHN'};

// Non-state actors, insurgencies and militant organizations (modern scenario)
// region: [ISO3, lonMin, lonMax, latMin, latMax] — provinces of the host whose centre lies inside are controlled at start
window.NONSTATE = [
 {id:'HTH', name:'Ansar Allah (Houthis)', leader:'Abdul-Malik al-Houthi', host:'YEM', color:'#2a7a3a', type:'Insurgent movement', ideology:'Zaydi Islamist', mil:200, region:[42.5,45.6,13.2,17.6], backer:'IRN', officials:'Political Council President:Mahdi al-Mashat|Spokesman:Mohammed Abdulsalam'},
 {id:'RSF', name:'Rapid Support Forces', leader:'Gen. Mohamed Hamdan Dagalo (Hemedti)', host:'SDN', color:'#8a6a2a', type:'Paramilitary', ideology:'Militarist', mil:100, region:[21.5,30.5,9.5,16.5], backer:'', officials:'Deputy:Abdelrahim Dagalo'},
 {id:'JNM', name:'JNIM', leader:'Iyad Ag Ghaly', host:'MLI', color:'#3a3a3a', type:'Militant organization', ideology:'Jihadist (al-Qaeda affiliate)', mil:6, region:[-6,1.5,13,20], backer:'', officials:'Military commander:Amadou Koufa'},
 {id:'ISS', name:'Islamic State (ISIS)', leader:'Abu Hafs al-Hashimi al-Qurashi', host:'SYR', color:'#1a1a1a', type:'Militant organization', ideology:'Jihadist (Salafi)', mil:5, region:[38.5,40.5,34.2,35.3], backer:'', officials:''},
 {id:'SHB', name:'al-Shabaab', leader:'Ahmed Diriye (Abu Ubaidah)', host:'SOM', color:'#2a2a2a', type:'Militant organization', ideology:'Jihadist (al-Qaeda affiliate)', mil:10, region:[41,45.5,-1.6,3.5], backer:'', officials:''},
 {id:'M23', name:'AFC/M23', leader:'Corneille Nangaa', host:'COD', color:'#6a3a8a', type:'Rebel alliance', ideology:'Ethno-nationalist', mil:8, region:[27.5,30,-4.5,-0.5], backer:'RWA', officials:'Military chief:Sultani Makenga'},
 {id:'TTP', name:'Tehrik-i-Taliban Pakistan', leader:'Noor Wali Mehsud', host:'PAK', color:'#4a4a2a', type:'Militant organization', ideology:'Jihadist', mil:7, region:[69,71.5,32,34.5], backer:'', officials:''},
 {id:'NUG', name:'National Unity Government (Myanmar)', leader:'Acting President Duwa Lashi La', host:'MMR', color:'#d8b04a', type:'Government in exile / resistance', ideology:'Federal democratic', mil:65, region:[94,96.5,20,26], backer:'', officials:'Prime Minister:Mahn Win Khaing Than'},
 {id:'ARK', name:'Arakan Army', leader:'Twan Mrat Naing', host:'MMR', color:'#b04a4a', type:'Ethnic armed organization', ideology:'Rakhine nationalist', mil:40, region:[92,94.4,17.5,21.5], backer:'', officials:''},
 {id:'ELN', name:'ELN', leader:'Antonio García', host:'COL', color:'#8a2a2a', type:'Guerrilla', ideology:'Marxist-Leninist', mil:6, region:[-72.6,-70,6,8], backer:'', officials:''},
 {id:'EMC', name:'FARC Dissidents (EMC)', leader:'Iván Mordisco', host:'COL', color:'#6a2a2a', type:'Guerrilla', ideology:'Marxist', mil:4, region:[-76.5,-74,1,3], backer:'', officials:''},
 {id:'VAN', name:'Viv Ansanm', leader:'Jimmy "Barbecue" Chérizier', host:'HTI', color:'#4a2a4a', type:'Armed gang coalition', ideology:'Criminal', mil:3, region:[-72.6,-71.9,18.3,19.0], backer:'', officials:''},
 {id:'HZB', name:'Hezbollah', leader:'Naim Qassem', host:'LBN', color:'#e8d03a', type:'Militant organization / party', ideology:'Shia Islamist', mil:30, region:null, backer:'IRN', officials:''},
 {id:'HMS', name:'Hamas', leader:'Khalil al-Hayya (Gaza chief)', host:'PSE', color:'#2a8a2a', type:'Militant organization', ideology:'Sunni Islamist', mil:15, region:null, backer:'IRN', officials:''},
 {id:'CJN', name:'Cartel de Jalisco Nueva Generación', leader:'Leadership contested', host:'MEX', color:'#5a3a2a', type:'Drug cartel', ideology:'Criminal', mil:15, region:null, backer:'', officials:''},
 {id:'SIN', name:'Sinaloa Cartel', leader:'Leadership contested (factional war)', host:'MEX', color:'#4a3a1a', type:'Drug cartel', ideology:'Criminal', mil:10, region:null, backer:'', officials:''},
];

// Ongoing conflicts at modern start
window.MODERN_WARS = [
 {a:['RUS'], b:['UKR'], name:'Russo-Ukrainian War', occupy:{RUS:[['UKR',36.8,40.5,46.0,49.5],['UKR',32.5,36.8,44.3,46.1]]}},
 {a:['ISR'], b:['IRN'], name:'Israel–Iran War'},
 {a:['SDN'], b:['RSF'], name:'Sudanese Civil War'},
 {a:['MMR'], b:['NUG','ARK'], name:'Myanmar Civil War'},
 {a:['YEM'], b:['HTH'], name:'Yemeni Civil War'},
 {a:['MLI','BFA','NER'], b:['JNM'], name:'Sahel Insurgency'},
 {a:['SOM'], b:['SHB'], name:'Somali Insurgency'},
 {a:['COD'], b:['M23'], name:'Kivu Conflict'},
 {a:['PAK'], b:['TTP'], name:'Khyber Insurgency'},
 {a:['COL'], b:['ELN','EMC'], name:'Colombian Armed Conflict'},
 {a:['HTI'], b:['VAN'], name:'Haitian Gang War'},
 {a:['SYR'], b:['ISS'], name:'Anti-ISIS Campaign'},
];

window.ALLIANCES_MODERN = {
 NATO:{name:'NATO', leader:'Secretary General Mark Rutte', color:'#2b5fb3'},
 EU:{name:'European Union', leader:'Commission President Ursula von der Leyen', color:'#2f49a8'},
 CSTO:{name:'CSTO', leader:'', color:'#6b4f2a'},
 SCO:{name:'Shanghai Cooperation Org.', leader:'', color:'#3a7f7a'},
 BRICS:{name:'BRICS', leader:'', color:'#a0742b'},
 GCC:{name:'Gulf Cooperation Council', leader:'', color:'#2b7a3d'},
 AL:{name:'Arab League', leader:'Sec-Gen Ahmed Aboul Gheit', color:'#3a6a3a'},
 AU:{name:'African Union', leader:'Chair Évariste Ndayishimiye', color:'#5a8a2a'},
 ASEAN:{name:'ASEAN', leader:'', color:'#2a6a9a'},
 MERCOSUR:{name:'Mercosur', leader:'', color:'#2a8a7a'},
 AES:{name:'Alliance of Sahel States', leader:'', color:'#8a6a2a'},
 QUAD:{name:'Quad', leader:'', color:'#4a4a9a'},
 AUKUS:{name:'AUKUS', leader:'', color:'#3a3a7a'},
 G7:{name:'G7', leader:'', color:'#555'}, G20:{name:'G20', leader:'', color:'#777'},
};
