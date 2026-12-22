// [name, lon, lat, 1 if in Northern Ireland, area, other name]. Northern Ireland isn't in the OS list, so its cities are added here
const PLACES=PLACE_S.split(';').map(s=>{const c=s.slice(-4),[a,area='']=s.slice(0,-4).split('*'),[n,o='']=a.split('~');return[n,parseInt(c.slice(0,2),36)/100-9,parseInt(c.slice(2),36)/100+49,0,area,o]})
 .concat([['Belfast',-5.93,54.6,1],['Derry/Londonderry',-7.31,55,1],['Lisburn',-6.04,54.51,1],['Newry',-6.34,54.18,1],['Armagh',-6.65,54.35,1],['Bangor',-5.67,54.66,1,'Northern Ireland']]);
const placeName=p=>p[4]?p[4]===p[0]?`${p[0]} (city)`:`${p[0]} (${p[4]})`:p[0];
