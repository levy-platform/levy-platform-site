/* English text for the "see your app" tool. Same shape as app-demo.he.js; the logic is in app-demo.js.
   In every function, s is the current state: what the visitor picked inside the phone. */
window.APP_TEXT = {
  locale: 'en-US',
  phone: '972546811084',
  money: function (n) { return '₪' + n.toLocaleString('en-US'); },

  ui: {
    pick: 'What do you run?',
    name: 'What is it called?',
    color: 'Color',
    more: 'What else matters to you?',
    phone: 'A demo of the app. The buttons work.',
    board: 'Admin panel',
    hint: 'Tap “{b}” on the phone, and watch what happens here.',
    now: 'now',
    back: 'Start over',
    msg: 'Your message, with a link to this demo',
    send: 'Send to Matan on WhatsApp',
    newTab: '(opens in a new window)',
    share: 'Send to a partner',
    copied: 'Link copied',
    copy: 'The link to the app you put together:',
    after: 'An app and admin panel like this usually take 3 to 6 weeks, or 6 to 10 with a website, invoices and payments. The price is fixed before we start, and the first call is free.',
    less: 'Less', plus: 'More', taken: 'Taken'
  },
  shareText: function (name) { return name ? 'This is what an app for “' + name + '” could look like' : 'This is what our app could look like'; },

  colors: [
    { v: '#1D4ED8', n: 'Blue' }, { v: '#0F766E', n: 'Teal' }, { v: '#2F6B3B', n: 'Green' },
    { v: '#7D5D27', n: 'Bronze' }, { v: '#A8320F', n: 'Red' }, { v: '#9D174D', n: 'Burgundy' },
    { v: '#6D28D9', n: 'Purple' }, { v: '#1C1915', n: 'Black' }
  ],

  features: [
    { id: 'wa', n: 'WhatsApp messages', i: 'chat', t: 'WhatsApp message sent', d: 'Automatically, with no typing' },
    { id: 'pay', n: 'Card payments', i: 'card', t: 'A customer paid by card', d: 'It’s already in today’s report' },
    { id: 'inv', n: 'Automatic invoices', i: 'doc', t: 'An invoice went out', d: 'Emailed to the customer' },
    { id: 'ai', n: 'AI assistant', i: 'spark', t: 'The assistant answered', d: 'Nobody had to stop working' },
    { id: 'off', n: 'Works offline', i: 'wifi', t: 'Saved without a signal', d: 'Syncs when you’re back online' },
    { id: 'xls', n: 'Excel export', i: 'grid', t: 'The monthly report is ready', d: 'An Excel file for your accountant' }
  ],

  message: function (o) {
    return (o.name ? 'Hi Matan, I saw on your site what an app for “' + o.name + '” could look like.' : 'Hi Matan, I saw on your site what our app could look like.') +
      '\nThe example I tried: ' + o.type +
      (o.features.length ? '\nImportant to us: ' + o.features.join(', ') : '') +
      '\nCan we talk?';
  },

  types: {
    salon: {
      name: 'Your salon', ph: 'e.g. Ronit’s Salon', sub: 'Main St. branch · open until 19:00', color: '#9D174D',
      pillsT: 'What’s it for?', pills: ['Haircut', 'Color', 'Blow-dry'],
      whoT: 'Who with?', who: [['Ron', 'with Ron'], ['Maya', 'with Maya'], ['Anyone free', 'with whoever’s free']], slotsT: 'Available times',
      go: function (s) { return 'Book ' + s.slot; },
      done: function (s) { return ['You’re booked', s.day + ' at ' + s.slot + '. We’ll remind you the day before.']; },
      kpi: [['Booked today', 8, 1], ['Open slots', 6, -1], ['Reminders', 8, 1]],
      events: function (s) { return [
        ['cal', 'New booking in the calendar', s.pill + ' ' + s.who + ', ' + s.day + ' at ' + s.slot],
        ['lock', 'That time is now taken', 'Nobody else can book it'],
        ['bell', 'Reminder scheduled', 'Goes out automatically, the day before']
      ]; }
    },
    food: {
      name: 'Your restaurant', ph: 'e.g. Nurit’s Cafe', sub: 'Open now · delivery within 40 min', color: '#A8320F',
      items: [['House burger', 58, 'burger', 1], ['Chopped salad', 42, 'salad', 0], ['Fries', 24, 'fries', 1], ['Lemonade', 16, 'drink', 0]],
      go: function (s, m) { return 'Place order · ' + m(s.total); },
      done: function () { return ['Order received', 'Follow it here until the courier arrives.']; },
      track: ['Received', 'In the kitchen', 'On its way'],
      kpi: [['Orders today', 23, 1], ['Sales today', 1940, 'total', 'money'], ['In the kitchen', 4, 1]],
      events: function (s, m) { return [
        ['bag', 'New order in the kitchen', s.count + (s.count === 1 ? ' item, ' : ' items, ') + m(s.total)],
        ['check', 'The order came straight to you', 'No commission to an outside app'],
        ['truck', 'The courier has the address', 'And the customer can see when it will arrive']
      ]; }
    },
    dist: {
      name: 'Your warehouse', ph: 'e.g. Cohen Distribution', sub: 'Hello, Corner Grocery', color: '#1D4ED8',
      note: ['Your usual order', 'We already filled it in for you'],
      items: [['Ice bag, 2 kg', null, 'ice', 20], ['Water, 1.5 L', null, 'bottle', 12], ['Case of soda', null, 'crate', 8]], step: 4, stock: 'In stock',
      go: function (s) { return 'Place order · ' + s.count + ' units'; },
      done: function () { return ['Order sent', 'Arrives tomorrow between 07:00 and 09:00.']; },
      kpi: [['Due tomorrow', 14, 1], ['Units in stock', 640, '-count'], ['Invoices', 14, 1]],
      events: function (s) { return [
        ['bag', 'New order: Corner Grocery', s.count + ' units, for tomorrow morning'],
        ['box', 'Stock updated itself', 'From 640 to ' + (640 - s.count)],
        ['truck', 'A stop was added to the route', 'The driver can already see it']
      ]; }
    },
    shop: {
      name: 'Your shop', ph: 'e.g. Studio Gefen', sub: 'Free delivery over ₪199', color: '#6D28D9',
      tiles: [['Mug', 69, 'mug', 1], ['Desk lamp', 189, 'lamp', 1], ['Tote bag', 79, 'tote', 0], ['Plant', 99, 'plant', 0]],
      go: function (s, m) { return 'Checkout · ' + m(s.total); },
      done: function (s) { return ['Thank you! We have your order', 'You earned ' + Math.round(s.total / 10) + ' loyalty points.']; },
      kpi: [['Orders today', 9, 1], ['Sales today', 1280, 'total', 'money'], ['Items in stock', 64, '-count']],
      events: function (s, m) { return [
        ['bag', 'New order on the site', s.count + (s.count === 1 ? ' item, ' : ' items, ') + m(s.total)],
        ['box', 'Stock updated', 'Online and in the shop, at the same time'],
        ['doc', 'The shipping label is ready', 'Print it and stick it on']
      ]; }
    },
    service: {
      name: 'Your business', ph: 'e.g. Avi’s Plumbing', sub: 'Opening a request takes a minute', color: '#0F766E',
      pillsT: 'What do you need?', pills: ['Repair', 'Install', 'Maintenance'],
      photo: '1 photo attached', field: ['What’s the problem?', 'The kitchen faucet has been dripping since yesterday'], field2: ['Address', '12 Hagefen St, 3rd floor'],
      go: function () { return 'Send request'; },
      done: function () { return ['We’ve got it, thank you', 'You’ll get a quote today.']; },
      kpi: [['Open requests', 6, 1], ['Quotes', 4, 1], ['Closed this month', 31, 0]],
      events: function (s) { return [
        ['chat', 'New request, with a photo', s.pill + ', 12 Hagefen St'],
        ['doc', 'Draft quote ready', 'Waiting for your approval'],
        ['eye', 'The customer can see the status', 'No need to call and ask']
      ]; }
    },
    move: {
      name: 'Your movers', ph: 'e.g. Yossi Moving', sub: 'Thursday · 5 stops', color: '#1D4ED8',
      stops: ['Levin family, Ra’anana', 'Studio Gefen, Herzliya', 'Dana Erez, Hod Hasharon', 'Ori Lavi, Kfar Saba', 'Noa Bareket, Ramat Hasharon'], order: [4, 1, 0, 3, 2],
      go: function () { return 'Plan the route'; },
      done: function () { return ['The route is ready', 'Done by 14:10 instead of 14:45.']; },
      kpi: [['Stops', 5, 0], ['Km today', 56, -18], ['Minutes driving', 125, -35]],
      events: function () { return [
        ['route', 'Route planned around traffic', '35 minutes less on the road'],
        ['chat', '5 messages are ready', 'An arrival time for each customer'],
        ['grid', 'The Excel file fills itself in', 'Nothing to type in the evening']
      ]; }
    },
    shift: {
      name: 'Your team', ph: 'e.g. Boulevard Bar', sub: 'Availability for next week', color: '#2F6B3B',
      days: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu'], shifts: ['Morning', 'Evening', 'Night'], off: ['1-1', '2-1', '3-2'],
      legend: ['Available', 'Can’t work'],
      go: function () { return 'Send availability'; },
      done: function () { return ['Availability sent', 'The schedule comes out on Thursday.']; },
      kpi: [['Responses', 11, 1], ['Shifts filled', 38, 2], ['Unfilled', 4, -2]],
      events: function (s) { return [
        ['user', 'Dana sent her availability', s.offCount === 0 ? 'Free for every shift' : s.offCount + (s.offCount === 1 ? ' shift she can’t work' : ' shifts she can’t work')],
        ['cal', 'A draft schedule is ready', '2 shifts left to fill'],
        ['bell', 'Reminder: publish on Thursday', 'Every employee will get an alert']
      ]; }
    },
    course: {
      name: 'Your course', ph: 'e.g. English with Yael', sub: 'Lesson 4 of 12', color: '#6D28D9',
      quizT: 'Question 7 of 20', quiz: 'What does “reluctant” mean?', answers: ['Eager', 'Hesitant', 'Tired', 'Curious'], right: 1,
      go: function () { return 'Check answer'; },
      done: function (s) { return s.ok ? ['Correct!', '13 more questions to reach today’s goal.'] : ['Not quite', 'The answer is “hesitant”. You’ll get this one again tomorrow.']; },
      kpi: [['Practiced today', 31, 1], ['Questions today', 412, 1], ['Average score', 78, 0]],
      events: function (s) { return [
        ['check', 'A student answered', s.ok ? 'Correct answer' : 'Wrong answer. It will come up again tomorrow'],
        ['chart', 'The class is weak on one topic', 'Linking words. Worth going over lesson 3'],
        ['bell', 'Practice reminder', 'Tomorrow at 18:00, on their phones']
      ]; }
    },
    idea: {
      name: 'Your idea', ph: 'A working name is fine', sub: 'First version', color: '#1C1915',
      hero: ['Something new is coming', 'Leave your number and get a first version to try.'], field: ['Your phone', '050-555-0142'],
      go: function () { return 'Join the list'; },
      done: function () { return ['You’re in', 'We sent you a link to the first version.']; },
      kpi: [['Signed up', 126, 1], ['Tried it', 58, 0], ['Comments', 14, 1]],
      events: function () { return [
        ['user', 'A new user signed up', 'Came from a friend’s link'],
        ['chat', 'A comment came in', '“It needs a share button”'],
        ['spark', 'The next version is planned', 'Based on what people asked for most']
      ]; }
    }
  }
};
