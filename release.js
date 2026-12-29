// Single runtime source of the displayed release. No save key changes.
const GTB_RELEASE=Object.freeze({version:'3.6',stage:'Beta',name:'Realistic Vehicles & Flyovers Update'});
function displayRelease(){
 const label=document.getElementById('gameVersion');
 if(label)label.textContent='V'+GTB_RELEASE.version+' '+GTB_RELEASE.stage.toUpperCase()+' · '+GTB_RELEASE.name.toUpperCase();
 document.title='GTB — Grand Theft Bawal v'+GTB_RELEASE.version+' '+GTB_RELEASE.stage;
}

displayRelease();
