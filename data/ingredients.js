const placeholder = emoji => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 90"><rect width="120" height="90" rx="16" fill="#d9eeea"/><text x="60" y="62" text-anchor="middle" font-size="48">${emoji}</text></svg>`)}`;

export const ingredients = [
 {id:'hylian-shroom',name:'Hylian Shroom',category:'Mushrooms',emoji:'🍄',groups:['mushroom'],image:placeholder('🍄')},
 {id:'sunshroom',name:'Sunshroom',category:'Mushrooms',emoji:'☀️🍄',groups:['mushroom','cold-resistant'],image:placeholder('☀️')},
 {id:'hearty-truffle',name:'Hearty Truffle',category:'Mushrooms',emoji:'💛🍄',groups:['mushroom','hearty'],image:placeholder('💛')},
 {id:'brightcap',name:'Brightcap',category:'Mushrooms',emoji:'💡🍄',groups:['mushroom','glow'],image:placeholder('💡')},
 {id:'rushroom',name:'Rushroom',category:'Mushrooms',emoji:'💨🍄',groups:['mushroom']},
 {id:'spicy-pepper',name:'Spicy Pepper',category:'Plants',emoji:'🌶️',groups:['cold-resistant']},
 {id:'mighty-thistle',name:'Mighty Thistle',category:'Plants',emoji:'🌿',groups:['attack-up']},
 {id:'wildberry',name:'Wildberry',category:'Fruit',emoji:'🫐',groups:['fruit']},
 {id:'apple',name:'Apple',category:'Fruit',emoji:'🍎',groups:['fruit']},
 {id:'palm-fruit',name:'Palm Fruit',category:'Fruit',emoji:'🥥',groups:['fruit']},
 {id:'sneaky-river-snail',name:'Sneaky River Snail',category:'Critters',emoji:'🐚',groups:['stealth']},
 {id:'hot-footed-frog',name:'Hot-Footed Frog',category:'Critters',emoji:'🐸',groups:['cold-resistant']},
 {id:'restless-cricket',name:'Restless Cricket',category:'Critters',emoji:'🦗',groups:['elixir-critters']},
 {id:'hyrule-bass',name:'Hyrule Bass',category:'Fish',emoji:'🐟'},
 {id:'hearty-salmon',name:'Hearty Salmon',category:'Fish',emoji:'🐠',groups:['hearty']},
 {id:'chillfin-trout',name:'Chillfin Trout',category:'Fish',emoji:'❄️🐟',groups:['cold-resistant']},
 {id:'raw-meat',name:'Raw Meat',category:'Meat',emoji:'🥩'},
 {id:'raw-prime-meat',name:'Raw Prime Meat',category:'Meat',emoji:'🍖'},
 {id:'rock-salt',name:'Rock Salt',category:'Minerals',emoji:'🧂'},
 {id:'acorn',name:'Acorn',category:'Nuts',emoji:'🌰'},
 {id:'bokoblin-horn',name:'Bokoblin Horn',category:'Monster Parts',emoji:'🦴',groups:['monster-part']},
 {id:'lizalfos-horn',name:'Lizalfos Horn',category:'Monster Parts',emoji:'🦎',groups:['monster-part']},
 {id:'keese-wing',name:'Keese Wing',category:'Monster Parts',emoji:'🪽',groups:['monster-part']}
];
