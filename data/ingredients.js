const placeholder = emoji => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 90"><rect width="120" height="90" rx="16" fill="#d9eeea"/><text x="60" y="62" text-anchor="middle" font-size="48">${emoji}</text></svg>`)}`;

export const ingredients = [
 {id:'hylian-shroom',name:'Hylian Shroom',category:'Mushrooms',emoji:'🍄',groups:['mushroom'],image:placeholder('🍄')},
 {id:'sunshroom',name:'Sunshroom',category:'Mushrooms',emoji:'☀️🍄',groups:['mushroom','cold-resistant'],image:'https://cdn.wikimg.net/en/zeldawiki/images/thumb/6/69/TotK_Sunshroom_Icon.png/32px-TotK_Sunshroom_Icon.png'},
 {id:'hearty-truffle',name:'Hearty Truffle',category:'Mushrooms',emoji:'💛🍄',groups:['mushroom','hearty'],image:placeholder('💛')},
 {id:'brightcap',name:'Brightcap',category:'Mushrooms',emoji:'💡🍄',groups:['mushroom','glow'],image:'https://cdn.wikimg.net/en/zeldawiki/images/thumb/e/e6/TotK_Brightcap_Icon.png/32px-TotK_Brightcap_Icon.png'},
 {id:'rushroom',name:'Rushroom',category:'Mushrooms',emoji:'💨🍄',groups:['mushroom']},
 {id:'spicy-pepper',name:'Spicy Pepper',category:'Plants',emoji:'🌶️',groups:['cold-resistant'],image:'https://cdn.wikimg.net/en/zeldawiki/images/thumb/9/90/TotK_Spicy_Pepper_Model.png/192px-TotK_Spicy_Pepper_Model.png'},
 {id:'mighty-thistle',name:'Mighty Thistle',category:'Plants',emoji:'🌿',groups:['attack-up']},
 {id:'wildberry',name:'Wildberry',category:'Fruit',emoji:'🫐',groups:['fruit']},
 {id:'apple',name:'Apple',category:'Fruit',emoji:'🍎',groups:['fruit']},
 {id:'palm-fruit',name:'Palm Fruit',category:'Fruit',emoji:'🥥',groups:['fruit']},
 {id:'sneaky-river-snail',name:'Sneaky River Snail',category:'Critters',emoji:'🐚',groups:['stealth'],image:'https://cdn.wikimg.net/en/zeldawiki/images/thumb/3/37/TotK_Sneaky_River_Snail_Icon.png/180px-TotK_Sneaky_River_Snail_Icon.png'},
 {id:'hot-footed-frog',name:'Hot-Footed Frog',category:'Critters',emoji:'🐸',groups:['cold-resistant']},
 {id:'restless-cricket',name:'Restless Cricket',category:'Critters',emoji:'🦗',groups:['elixir-critters']},
 {id:'hyrule-bass',name:'Hyrule Bass',category:'Fish',emoji:'🐟',image:'https://cdn.wikimg.net/en/zeldawiki/images/thumb/b/bd/TotK_Hyrule_Bass_Icon.png/180px-TotK_Hyrule_Bass_Icon.png'},
 {id:'hearty-salmon',name:'Hearty Salmon',category:'Fish',emoji:'🐠',groups:['hearty']},
 {id:'chillfin-trout',name:'Chillfin Trout',category:'Fish',emoji:'❄️🐟',groups:['cold-resistant'],image:'https://cdn.wikimg.net/en/zeldawiki/images/thumb/c/ce/TotK_Chillfin_Trout_Icon.png/32px-TotK_Chillfin_Trout_Icon.png'},
 {id:'raw-meat',name:'Raw Meat',category:'Meat',emoji:'🥩',image:'https://cdn.wikimg.net/en/zeldawiki/images/thumb/b/b0/TotK_Raw_Meat_Model.png/306px-TotK_Raw_Meat_Model.png'},
 {id:'raw-prime-meat',name:'Raw Prime Meat',category:'Meat',emoji:'🍖',image:'https://cdn.wikimg.net/en/zeldawiki/images/thumb/2/2a/TotK_Raw_Prime_Meat_Model.png/229px-TotK_Raw_Prime_Meat_Model.png'},
 {id:'rock-salt',name:'Rock Salt',category:'Minerals',emoji:'🧂'},
 {id:'acorn',name:'Acorn',category:'Nuts',emoji:'🌰',image:'https://cdn.wikimg.net/en/zeldawiki/images/thumb/f/fe/TotK_Acorn_Icon.png/120px-TotK_Acorn_Icon.png'},
 {id:'bokoblin-horn',name:'Bokoblin Horn',category:'Monster Parts',emoji:'🦴',groups:['monster-part'],image:'https://cdn.wikimg.net/en/zeldawiki/images/thumb/5/5b/TotK_Bokoblin_Horn_Icon.png/120px-TotK_Bokoblin_Horn_Icon.png'},
 {id:'lizalfos-horn',name:'Lizalfos Horn',category:'Monster Parts',emoji:'🦎',groups:['monster-part']},
 {id:'keese-wing',name:'Keese Wing',category:'Monster Parts',emoji:'🪽',groups:['monster-part']}
];
