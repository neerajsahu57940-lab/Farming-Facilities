export interface StateLocationEntry {
  state: string;
  type: 'State' | 'Union Territory';
  pinPrefixes: string[];
  districts: Array<{
    district: string;
    places: string[]; // Cities, towns, blocks/tehsils, and villages
  }>;
}

export const INDIA_STATES_AND_UTS: StateLocationEntry[] = [
  {
    state: 'Andhra Pradesh',
    type: 'State',
    pinPrefixes: ['51', '52', '53'],
    districts: [
      { district: 'Guntur', places: ['Guntur City', 'Tenali', 'Mangalagiri', 'Narasaraopet', 'Prathipadu (Village)', 'Tadikonda (Village)'] },
      { district: 'Krishna / NTR', places: ['Vijayawada', 'Machilipatnam', 'Gudivada', 'Nuzvid', 'Vuyyuru (Town)', 'Kankipadu (Village)'] },
      { district: 'East Godavari', places: ['Rajamahendravaram', 'Kakinada', 'Amalapuram', 'Mandapeta', 'Kadiam (Village)', 'Dowleswaram'] },
      { district: 'Kurnool', places: ['Kurnool City', 'Adoni', 'Nandyal', 'Yemmiganur', 'Alur (Tehsil)', 'Kodumur (Village)'] },
      { district: 'Anantapur', places: ['Anantapuramu', 'Hindupur', 'Dharmavaram', 'Tadipatri', 'Kalyandurg', 'Raptadu (Village)'] },
    ],
  },
  {
    state: 'Arunachal Pradesh',
    type: 'State',
    pinPrefixes: ['79'],
    districts: [
      { district: 'Papum Pare', places: ['Itanagar', 'Naharlagun', 'Doimukh', 'Banderdewa', 'Sagalee (Circle)', 'Kimin (Village)'] },
      { district: 'East Siang', places: ['Pasighat', 'Ruksin', 'Mebo', 'Bilat (Village)', 'Sille-Oyan'] },
      { district: 'Lower Subansiri', places: ['Ziro', 'Hapoli', 'Yachuli', 'Hong (Village)', 'Hari (Village)'] },
    ],
  },
  {
    state: 'Assam',
    type: 'State',
    pinPrefixes: ['78'],
    districts: [
      { district: 'Kamrup Metropolitan', places: ['Guwahati', 'Dispur', 'Sonapur', 'Chandrapur', 'Khetri (Village)'] },
      { district: 'Jorhat', places: ['Jorhat Town', 'Titabor', 'Mariani', 'Teok', 'Dhekiakhowa (Village)'] },
      { district: 'Nagaon', places: ['Nagaon Town', 'Hojai', 'Kampur', 'Raha', 'Kaliabor', 'Dhing (Village)'] },
      { district: 'Dibrugarh', places: ['Dibrugarh Town', 'Naharkatia', 'Chabua', 'Moranhat', 'Tengakhat (Village)'] },
    ],
  },
  {
    state: 'Bihar',
    type: 'State',
    pinPrefixes: ['80', '81', '82', '83', '84', '85'],
    districts: [
      { district: 'Patna', places: ['Patna City', 'Danapur', 'Bihta', 'Barh', 'Masaurhi', 'Phulwari Sharif', 'Maner (Village)'] },
      { district: 'Muzaffarpur', places: ['Muzaffarpur City', 'Motipur', 'Kanti', 'Sakra', 'Bochahan (Block)', 'Saraiya (Village)'] },
      { district: 'Gaya', places: ['Gaya City', 'Bodh Gaya', 'Sherghati', 'Tekari', 'Wazirganj (Village)', 'Belaganj'] },
      { district: 'Bhagalpur', places: ['Bhagalpur City', 'Kahalgaon', 'Sultanganj', 'Naugachhia', 'Sabour (Block)', 'Pirpainti'] },
      { district: 'Darbhanga', places: ['Darbhanga City', 'Laheriasarai', 'Benipur', 'Jale', 'Bahadurpur (Village)'] },
      { district: 'Purnia', places: ['Purnia City', 'Banmankhi', 'Kasba', 'Dhamdaha', 'Baisi (Block)'] },
    ],
  },
  {
    state: 'Chhattisgarh',
    type: 'State',
    pinPrefixes: ['49'],
    districts: [
      { district: 'Raipur', places: ['Raipur City', 'Arang', 'Abhanpur', 'Tilda Newra', 'Kharora (Town)', 'Mandir Hasaud (Village)'] },
      { district: 'Bilaspur', places: ['Bilaspur City', 'Kota', 'Takhatpur', 'Masturi', 'Ratanpur', 'Bilha (Block)'] },
      { district: 'Durg', places: ['Durg City', 'Bhilai', 'Patan', 'Dhamdha', 'Utai (Village)'] },
      { district: 'Bastar', places: ['Jagdalpur', 'Bastar (Village)', 'Bakawand', 'Tokapal', 'Lohandiguda'] },
    ],
  },
  {
    state: 'Goa',
    type: 'State',
    pinPrefixes: ['40'],
    districts: [
      { district: 'North Goa', places: ['Panaji', 'Mapusa', 'Bicholim', 'Ponda', 'Pernem', 'Sattari (Valpoi)', 'Aldona (Village)'] },
      { district: 'South Goa', places: ['Margao', 'Vasco da Gama', 'Quepem', 'Canacona', 'Sanguem', 'Curchorem', 'Salcete (Village)'] },
    ],
  },
  {
    state: 'Gujarat',
    type: 'State',
    pinPrefixes: ['36', '37', '38', '39'],
    districts: [
      { district: 'Ahmedabad', places: ['Ahmedabad City', 'Sanand', 'Dholka', 'Bavla', 'Viramgam', 'Dhandhuka'] },
      { district: 'Rajkot', places: ['Rajkot City', 'Gondal', 'Jetpur', 'Jasdan', 'Dhoraji', 'Lodhika (Village)'] },
      { district: 'Anand', places: ['Anand City', 'Petlad', 'Borsad', 'Khambhat', 'Umreth', 'Ode (Village)'] },
      { district: 'Surat', places: ['Surat City', 'Bardoli', 'Kamrej', 'Olpad', 'Mandvi', 'Mahuva (Village)'] },
      { district: 'Banaskantha', places: ['Palanpur', 'Deesa', 'Dhanera', 'Tharad', 'Kankrej (Taluka)'] },
      { district: 'Junagadh', places: ['Junagadh City', 'Keshod', 'Mangrol', 'Visavadar', 'Vanthali (Village)'] },
    ],
  },
  {
    state: 'Haryana',
    type: 'State',
    pinPrefixes: ['12', '13'],
    districts: [
      { district: 'Karnal', places: ['Karnal City', 'Gharaunda', 'Assandh', 'Nilokheri', 'Indri', 'Taraori (Town)'] },
      { district: 'Hisar', places: ['Hisar City', 'Hansi', 'Barwala', 'Narnaund', 'Adampur (Village)', 'Uklana'] },
      { district: 'Sirsa', places: ['Sirsa City', 'Dabwali', 'Ellenabad', 'Rania', 'Kalanwali', 'Nathusari Chopta (Village)'] },
      { district: 'Kurukshetra', places: ['Thanesar', 'Pehowa', 'Shahabad Markanda', 'Ladwa', 'Babain (Village)'] },
      { district: 'Gurugram', places: ['Gurugram City', 'Sohna', 'Pataudi', 'Farrukhnagar', 'Manesar'] },
    ],
  },
  {
    state: 'Himachal Pradesh',
    type: 'State',
    pinPrefixes: ['17'],
    districts: [
      { district: 'Shimla', places: ['Shimla City', 'Rohru', 'Theog', 'Rampur Bushahr', 'Kotkhai (Apple Belt)', 'Jubbal (Village)'] },
      { district: 'Kangra', places: ['Dharamshala', 'Palampur', 'Kangra Town', 'Nurpur', 'Baijnath', 'Dehra Gopipur'] },
      { district: 'Kullu', places: ['Kullu Town', 'Manali', 'Bhuntar', 'Banjar', 'Naggar (Village)'] },
      { district: 'Solan', places: ['Solan City', 'Baddi', 'Nalagarh', 'Arki', 'Kandaghat (Village)'] },
    ],
  },
  {
    state: 'Jharkhand',
    type: 'State',
    pinPrefixes: ['81', '82', '83'],
    districts: [
      { district: 'Ranchi', places: ['Ranchi City', 'Kanke', 'Namkum', 'Ormanjhi', 'Bundu', 'Mandar (Village)'] },
      { district: 'Hazaribagh', places: ['Hazaribagh Town', 'Barhi', 'Ichak', 'Bishnugarh', 'Chouparan (Village)'] },
      { district: 'East Singhbhum', places: ['Jamshedpur', 'Ghatshila', 'Baharagora', 'Chakulia', 'Potka (Block)'] },
      { district: 'Deoghar', places: ['Deoghar City', 'Madhupur', 'Jasidih', 'Sarath (Village)'] },
    ],
  },
  {
    state: 'Karnataka',
    type: 'State',
    pinPrefixes: ['56', '57', '58', '59'],
    districts: [
      { district: 'Bengaluru Rural / Urban', places: ['Bengaluru', 'Doddaballapura', 'Devanahalli', 'Nelamangala', 'Hosakote'] },
      { district: 'Mysuru', places: ['Mysuru City', 'Nanjangud', 'Hunsur', 'T. Narasipura', 'Periyapatna', 'Bannur (Village)'] },
      { district: 'Belagavi', places: ['Belagavi City', 'Gokak', 'Athani', 'Bailhongal', 'Chikkodi', 'Savadatti'] },
      { district: 'Mandya', places: ['Mandya City', 'Maddur', 'Malavalli', 'Pandavapura', 'Srirangapatna (Town)'] },
      { district: 'Raichur', places: ['Raichur City', 'Sindhanur', 'Manvi', 'Lingasugur', 'Devadurga (Village)'] },
      { district: 'Shivamogga', places: ['Shivamogga City', 'Bhadravati', 'Sagara', 'Shikaripura', 'Thirthahalli'] },
    ],
  },
  {
    state: 'Kerala',
    type: 'State',
    pinPrefixes: ['67', '68', '69'],
    districts: [
      { district: 'Palakkad', places: ['Palakkad City', 'Ottapalam', 'Chittur', 'Alathur', 'Mannarkkad', 'Pattambi'] },
      { district: 'Wayanad', places: ['Kalpetta', 'Sulthan Bathery', 'Mananthavady', 'Meppadi (Village)', 'Pulpally'] },
      { district: 'Idukki', places: ['Thodupuzha', 'Kattappana', 'Munnar', 'Kumily', 'Adimali (Town)'] },
      { district: 'Ernakulam', places: ['Kochi', 'Aluva', 'Muvattupuzha', 'Perumbavoor', 'Kothamangalam'] },
      { district: 'Thrissur', places: ['Thrissur City', 'Chalakudy', 'Irinjalakuda', 'Kodungallur', 'Kunnamkulam'] },
    ],
  },
  {
    state: 'Madhya Pradesh',
    type: 'State',
    pinPrefixes: ['45', '46', '47', '48'],
    districts: [
      { district: 'Indore', places: ['Indore City', 'Mhow (Dr. Ambedkar Nagar)', 'Depalpur', 'Sanwer', 'Hatod (Village)', 'Gautampura'] },
      { district: 'Sehore', places: ['Sehore City', 'Ashta', 'Ichhawar', 'Nasrullaganj', 'Budhni', 'Shyampur (Village)'] },
      { district: 'Ujjain', places: ['Ujjain City', 'Nagda', 'Barnagar', 'Khachrod', 'Mahidpur', 'Tarana (Village)'] },
      { district: 'Dewas', places: ['Dewas City', 'Sonkatch', 'Bagli', 'Kannod', 'Khategaon', 'Tonk Khurd (Village)'] },
      { district: 'Bhopal', places: ['Bhopal City', 'Berasia', 'Phanda (Block)', 'Kolar Road'] },
      { district: 'Jabalpur', places: ['Jabalpur City', 'Sihora', 'Patan', 'Shahpura', 'Panagar (Town)'] },
      { district: 'Gwalior', places: ['Gwalior City', 'Dabra', 'Bhitarwar', 'Morar', 'Tekanpur (Village)'] },
    ],
  },
  {
    state: 'Maharashtra',
    type: 'State',
    pinPrefixes: ['40', '41', '42', '43', '44'],
    districts: [
      { district: 'Nashik', places: ['Nashik City', 'Lasalgaon (Mandi)', 'Niphad', 'Malegaon', 'Sinnar', 'Dindori', 'Ozar (Village)'] },
      { district: 'Pune', places: ['Pune City', 'Baramati', 'Junnar', 'Shirur', 'Indapur', 'Daund', 'Narayangaon (Village)'] },
      { district: 'Nagpur', places: ['Nagpur City', 'Katol (Orange Belt)', 'Kalmeshwar', 'Kamptee', 'Ramtek', 'Umred'] },
      { district: 'Chhatrapati Sambhajinagar', places: ['Sambhajinagar City', 'Paithan', 'Vaijapur', 'Gangapur', 'Sillod', 'Kannad'] },
      { district: 'Kolhapur', places: ['Kolhapur City', 'Ichalkaranji', 'Karveer', 'Shirol', 'Kagal', 'Gadhinglaj'] },
      { district: 'Ahmednagar', places: ['Ahilyanagar City', 'Shrirampur', 'Sangamner', 'Rahuri', 'Kopargaon', 'Shrigonda'] },
    ],
  },
  {
    state: 'Manipur',
    type: 'State',
    pinPrefixes: ['79'],
    districts: [
      { district: 'Imphal West / East', places: ['Imphal City', 'Lamphelpat', 'Wangoi', 'Lamlai', 'Sawombung (Village)'] },
      { district: 'Thoubal', places: ['Thoubal Town', 'Lilong', 'Kakching', 'Yairipok (Village)'] },
    ],
  },
  {
    state: 'Meghalaya',
    type: 'State',
    pinPrefixes: ['79'],
    districts: [
      { district: 'East Khasi Hills', places: ['Shillong', 'Sohra (Cherrapunji)', 'Mawphlang', 'Mylliem (Village)'] },
      { district: 'West Garo Hills', places: ['Tura', 'Dalu', 'Tikrikilla', 'Rongram (Block)'] },
    ],
  },
  {
    state: 'Mizoram',
    type: 'State',
    pinPrefixes: ['79'],
    districts: [
      { district: 'Aizawl', places: ['Aizawl City', 'Sairang', 'Darlawn', 'Sialsuk (Village)'] },
      { district: 'Lunglei', places: ['Lunglei Town', 'Hnahthial', 'Tlabung'] },
    ],
  },
  {
    state: 'Nagaland',
    type: 'State',
    pinPrefixes: ['79'],
    districts: [
      { district: 'Kohima', places: ['Kohima Town', 'Jakhama', 'Tseminyu', 'Khonoma (Village)'] },
      { district: 'Dimapur', places: ['Dimapur City', 'Chümoukedima', 'Medziphema (Pineapple Belt)', 'Niuland'] },
    ],
  },
  {
    state: 'Odisha',
    type: 'State',
    pinPrefixes: ['75', '76', '77'],
    districts: [
      { district: 'Khordha', places: ['Bhubaneswar', 'Khordha Town', 'Jatni', 'Balugaon', 'Tangi (Block)'] },
      { district: 'Cuttack', places: ['Cuttack City', 'Athagarh', 'Banki', 'Salepur', 'Niali (Village)'] },
      { district: 'Bargarh', places: ['Bargarh Town', 'Padampur', 'Attabira', 'Sohela', 'Barpali (Village)'] },
      { district: 'Sambalpur', places: ['Sambalpur City', 'Burla', 'Hirakud', 'Kuchinda', 'Rairakhol'] },
      { district: 'Ganjam', places: ['Berhampur', 'Chhatrapur', 'Aska', 'Bhanjanagar', 'Hinjilicut'] },
    ],
  },
  {
    state: 'Punjab',
    type: 'State',
    pinPrefixes: ['14', '15', '16'],
    districts: [
      { district: 'Ludhiana', places: ['Ludhiana City', 'Khanna', 'Jagraon', 'Samrala', 'Raikot', 'Mullanpur Dakha (Village)'] },
      { district: 'Amritsar', places: ['Amritsar City', 'Ajnala', 'Baba Bakala', 'Majitha', 'Rayya', 'Attari (Village)'] },
      { district: 'Bathinda', places: ['Bathinda City', 'Rampura Phul', 'Talwandi Sabo', 'Maur', 'Goniana (Town)'] },
      { district: 'Patiala', places: ['Patiala City', 'Rajpura', 'Nabha', 'Samana', 'Patran (Village)'] },
      { district: 'Moga', places: ['Moga City', 'Bagha Purana', 'Nihal Singh Wala', 'Dharamkot'] },
    ],
  },
  {
    state: 'Rajasthan',
    type: 'State',
    pinPrefixes: ['30', '31', '32', '33', '34'],
    districts: [
      { district: 'Jaipur', places: ['Jaipur City', 'Chomu', 'Shahpura', 'Bassi', 'Sanganer', 'Phulera (Town)'] },
      { district: 'Kota', places: ['Kota City', 'Ramganj Mandi', 'Sangod', 'Itawa', 'Sultanpur (Village)'] },
      { district: 'Sri Ganganagar', places: ['Sri Ganganagar City', 'Suratgarh', 'Raisinghnagar', 'Padampur', 'Anupgarh'] },
      { district: 'Jodhpur', places: ['Jodhpur City', 'Bilara', 'Osian', 'Phalodi', 'Mathania (Chilli Belt)'] },
      { district: 'Udaipur', places: ['Udaipur City', 'Mavli', 'Vallabhnagar', 'Salumber', 'Gogunda (Village)'] },
    ],
  },
  {
    state: 'Sikkim',
    type: 'State',
    pinPrefixes: ['73'],
    districts: [
      { district: 'Gangtok', places: ['Gangtok City', 'Ranipool', 'Pakyong', 'Singtam', 'Ranka (Village)'] },
      { district: 'Namchi', places: ['Namchi Town', 'Jorethang', 'Ravangla', 'Temi (Tea Estate)'] },
    ],
  },
  {
    state: 'Tamil Nadu',
    type: 'State',
    pinPrefixes: ['60', '61', '62', '63', '64'],
    districts: [
      { district: 'Coimbatore', places: ['Coimbatore City', 'Pollachi', 'Mettupalayam', 'Sulur', 'Kinathukadavu (Village)'] },
      { district: 'Thanjavur', places: ['Thanjavur City', 'Kumbakonam', 'Pattukkottai', 'Orathanadu', 'Thiruvaiyaru (Village)'] },
      { district: 'Erode', places: ['Erode City', 'Gobichettipalayam', 'Bhavani', 'Sathyamangalam', 'Perundurai'] },
      { district: 'Madurai', places: ['Madurai City', 'Melur', 'Thirumangalam', 'Usilampatti', 'Vadipatti (Village)'] },
      { district: 'Salem', places: ['Salem City', 'Attur', 'Mettur', 'Omalur', 'Sankagiri'] },
    ],
  },
  {
    state: 'Telangana',
    type: 'State',
    pinPrefixes: ['50'],
    districts: [
      { district: 'Warangal / Hanumakonda', places: ['Warangal City', 'Enumamula (Mandi)', 'Narsampet', 'Parkal', 'Wardhannapet (Village)'] },
      { district: 'Hyderabad / Rangareddy', places: ['Hyderabad', 'Shamshabad', 'Ibrahimpatnam', 'Chevella', 'Shadnagar'] },
      { district: 'Nizamabad', places: ['Nizamabad City', 'Armoor (Turmeric Belt)', 'Bodhan', 'Balkonda (Village)'] },
      { district: 'Karimnagar', places: ['Karimnagar City', 'Huzurabad', 'Jammikunta', 'Choppadandi (Village)'] },
    ],
  },
  {
    state: 'Tripura',
    type: 'State',
    pinPrefixes: ['79'],
    districts: [
      { district: 'West Tripura', places: ['Agartala', 'Jirania', 'Mohanpur', 'Bishalgarh', 'Ranirbazar (Village)'] },
      { district: 'Dhalai', places: ['Ambassa', 'Kamalpur', 'Gandacherra', 'Manu (Block)'] },
    ],
  },
  {
    state: 'Uttar Pradesh',
    type: 'State',
    pinPrefixes: ['20', '21', '22', '23', '24', '25', '26', '27', '28'],
    districts: [
      { district: 'Varanasi', places: ['Varanasi City', 'Pindra', 'Raja Talab', 'Cholapur', 'Sevapuri (Block)', 'Kashi Vidyapeeth'] },
      { district: 'Lucknow', places: ['Lucknow City', 'Malihabad (Mango Belt)', 'Mohanlalganj', 'Bakshi Ka Talab', 'Gosainganj'] },
      { district: 'Meerut', places: ['Meerut City', 'Mawana', 'Sardhana', 'Daurala', 'Hastinapur (Village)'] },
      { district: 'Agra', places: ['Agra City', 'Fatehabad', 'Kheragarh', 'Etmadpur', 'Bah', 'Kiraoli (Village)'] },
      { district: 'Prayagraj', places: ['Prayagraj City', 'Phulpur', 'Soraon', 'Karchhana', 'Handia', 'Meja (Village)'] },
      { district: 'Gorakhpur', places: ['Gorakhpur City', 'Sahjanwa', 'Chauri Chaura', 'Bansgaon', 'Campierganj (Village)'] },
      { district: 'Kanpur Nagar / Dehat', places: ['Kanpur City', 'Bilhaur', 'Ghatampur', 'Akbarpur', 'Pukhrayan'] },
    ],
  },
  {
    state: 'Uttarakhand',
    type: 'State',
    pinPrefixes: ['24', '26'],
    districts: [
      { district: 'Udham Singh Nagar', places: ['Rudrapur', 'Kashipur', 'Haldwani Gate', 'Kichha', 'Sitarganj', 'Pantnagar (Agri Univ)'] },
      { district: 'Dehradun', places: ['Dehradun City', 'Vikasnagar', 'Rishikesh', 'Doiwala', 'Chakrata (Village)'] },
      { district: 'Nainital', places: ['Haldwani', 'Nainital', 'Ramnagar', 'Ramgarh (Fruit Belt)', 'Bhimtal'] },
      { district: 'Haridwar', places: ['Haridwar City', 'Roorkee', 'Laksar', 'Manglaur', 'Bhagwanpur (Village)'] },
    ],
  },
  {
    state: 'West Bengal',
    type: 'State',
    pinPrefixes: ['70', '71', '72', '73', '74'],
    districts: [
      { district: 'Purba Bardhaman', places: ['Bardhaman City', 'Kalna', 'Katwa', 'Memari', 'Galsi (Village)'] },
      { district: 'Hooghly', places: ['Chinsurah', 'Singur', 'Arambagh', 'Tarakeswar', 'Pandua (Potato Belt)'] },
      { district: 'Murshidabad', places: ['Baharampur', 'Kandi', 'Jangipur', 'Lalbagh', 'Beldanga (Village)'] },
      { district: 'Darjeeling', places: ['Siliguri', 'Darjeeling Town', 'Kurseong', 'Mirik', 'Naxalbari (Village)'] },
      { district: 'Kolkata / South 24 Parganas', places: ['Kolkata', 'Baruipur', 'Diamond Harbour', 'Canning', 'Kakdwip'] },
    ],
  },
  // 8 Union Territories
  {
    state: 'Andaman & Nicobar Islands',
    type: 'Union Territory',
    pinPrefixes: ['74'],
    districts: [
      { district: 'South Andaman', places: ['Sri Vijaya Puram (Port Blair)', 'Ferrargunj', 'Bambooflat', 'Prothrapur (Village)'] },
      { district: 'North & Middle Andaman', places: ['Diglipur', 'Mayabunder', 'Rangat'] },
    ],
  },
  {
    state: 'Chandigarh',
    type: 'Union Territory',
    pinPrefixes: ['16'],
    districts: [
      { district: 'Chandigarh', places: ['Chandigarh City', 'Manimajra', 'Dhanas (Village)', 'Maloya', 'Kaimbwala'] },
    ],
  },
  {
    state: 'Dadra & Nagar Haveli and Daman & Diu',
    type: 'Union Territory',
    pinPrefixes: ['39'],
    districts: [
      { district: 'Dadra & Nagar Haveli', places: ['Silvassa', 'Naroli', 'Khanvel (Village)', 'Rakholi'] },
      { district: 'Daman & Diu', places: ['Daman', 'Diu', 'Nani Daman', 'Ghoghla (Village)'] },
    ],
  },
  {
    state: 'Delhi (NCT)',
    type: 'Union Territory',
    pinPrefixes: ['11'],
    districts: [
      { district: 'Delhi', places: ['New Delhi', 'Azadpur Mandi', 'Najafgarh (Rural)', 'Narela Mandi', 'Alipur (Village)', 'Bawana'] },
    ],
  },
  {
    state: 'Jammu & Kashmir',
    type: 'Union Territory',
    pinPrefixes: ['18', '19'],
    districts: [
      { district: 'Jammu', places: ['Jammu City', 'RS Pura (Basmati Belt)', 'Akhnoor', 'Bishnah', 'Samba'] },
      { district: 'Srinagar & Pulwama', places: ['Srinagar', 'Pampore (Saffron Belt)', 'Pulwama', 'Sopore (Apple Mandi)', 'Anantnag'] },
    ],
  },
  {
    state: 'Ladakh',
    type: 'Union Territory',
    pinPrefixes: ['19'],
    districts: [
      { district: 'Leh & Kargil', places: ['Leh Town', 'Nubra (Diskit)', 'Kargil', 'Zanskar (Padum)', 'Shey (Village)'] },
    ],
  },
  {
    state: 'Lakshadweep',
    type: 'Union Territory',
    pinPrefixes: ['68'],
    districts: [
      { district: 'Lakshadweep', places: ['Kavaratti', 'Agatti', 'Minicoy', 'Andrott', 'Kalpeni'] },
    ],
  },
  {
    state: 'Puducherry',
    type: 'Union Territory',
    pinPrefixes: ['60', '53', '67'],
    districts: [
      { district: 'Puducherry & Karaikal', places: ['Puducherry City', 'Karaikal', 'Mahe', 'Yanam', 'Bahour (Village)', 'Villianur'] },
    ],
  },
];

export const INDIAN_LOCATIONS: string[] = [
  'Indore, Madhya Pradesh',
  'Karnal, Haryana',
  'Nashik, Maharashtra',
  'Ludhiana, Punjab',
  'Rajkot, Gujarat',
  'Warangal, Telangana',
  'Varanasi, Uttar Pradesh',
  'Jaipur, Rajasthan',
  'Patna, Bihar',
  'Mysuru, Karnataka',
  'Thanjavur, Tamil Nadu',
  'Bardhaman, West Bengal',
  'Cuttack, Odisha',
  'Palakkad, Kerala',
  'Guwahati, Assam',
  'Raipur, Chhattisgarh',
];

export function resolvePinPrefixToState(pin: string): string | null {
  const clean = pin.trim();
  if (!/^\d{6}$/.test(clean)) return null;
  const prefix = clean.slice(0, 2);
  const match = INDIA_STATES_AND_UTS.find((s) => s.pinPrefixes.includes(prefix));
  return match ? match.state : null;
}
