/* Cute random constellation names, like "The Sleepy Teacup". */
(function () {
  'use strict';
  const ADJ = [
    'Sleepy', 'Tiny', 'Cozy', 'Wobbly', 'Giggly', 'Dreamy', 'Fluffy', 'Brave', 'Snuggly', 'Humming',
    'Wandering', 'Velvet', 'Puffy', 'Shy', 'Twinkly', 'Drowsy', 'Bouncy', 'Hidden', 'Lucky', 'Gentle',
    'Curious', 'Little', 'Happy', 'Yawning', 'Dancing', 'Sparkly', 'Quiet', 'Round', 'Chubby', 'Silly',
    'Starry', 'Hopping', 'Peaceful', 'Glowing', 'Bashful', 'Sugary', 'Cuddly', 'Merry', 'Dozy', 'Pocket',
  ];
  const NOUN = [
    'Teacup', 'Teapot', 'Bunny', 'Kitten', 'Dumpling', 'Mitten', 'Snail', 'Pancake', 'Acorn', 'Duckling',
    'Muffin', 'Owl', 'Whale', 'Kettle', 'Teddy', 'Moth', 'Comet', 'Pebble', 'Sock', 'Strawberry',
    'Cloud', 'Hedgehog', 'Fox', 'Otter', 'Crown', 'Umbrella', 'Sailboat', 'Penguin', 'Mushroom', 'Cupcake',
    'Lantern', 'Turtle', 'Frog', 'Seal', 'Bear', 'Biscuit', 'Jellyfish', 'Hamster', 'Pumpkin', 'Slipper',
    'Dragon', 'Piglet', 'Fawn', 'Mouse', 'Cocoa', 'Raindrop', 'Toadstool', 'Puffin', 'Lamb', 'Kite',
  ];
  window.StarNames = {
    random(rng = Math.random) {
      return `The ${ADJ[Math.floor(rng() * ADJ.length)]} ${NOUN[Math.floor(rng() * NOUN.length)]}`;
    },
  };
})();
