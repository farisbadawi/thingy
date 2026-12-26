export default {
  phone: `
statusbarp | Status bar | The strip at the top with the time, signal and battery. | Make the status bar text dark, because the screen behind it is light. | top of the phone; battery and time; clock at the top
navbarp | Navigation bar | The bar under the status bar with the screen title and a back button. | Put the plant's name in the navigation bar with a back button on the left. | top title; bar with the back arrow; header on the phone
tabbar | Tab bar | The row of icons at the bottom that switches between the main parts. | Add a tab bar with four tabs: Home, Search, Saved, Me. | buttons at the bottom; bottom menu; icons at the bottom; bottom navigation
safearea | Safe area | The part of the screen that the notch and the home bar do not cover. | Keep the buttons inside the safe area so the home bar does not cover them. | hidden behind the notch; cut off at the bottom; covered by the home bar
homebar | Home indicator | The thin line at the very bottom that you swipe to leave the app. | Add 34 points of space so the button does not touch the home indicator. | line at the bottom; swipe up line; bottom bar line
notch | Notch | The cutout at the top for the camera. | Check that nothing important sits behind the notch. | dynamic island; black part at the top; camera hole; cutout
sheet | Bottom sheet | A panel that slides up from the bottom and can be dragged down. | Open the filters in a bottom sheet that covers half the screen. | slides up from the bottom; panel at the bottom; pop up from below; half screen thing
grabber | Drag handle | The little grey bar that tells you a sheet can be dragged. | Add a drag handle to the top of the sheet. | little grey line; small bar on top of the panel; grab bar
listcell | List row | One line in a phone list, with a little arrow if it opens something. | Make each list row at least 44 points tall. | line in the list; cell; settings row; item with an arrow
segmented | Segmented control | Two to four joined options where one is picked. | Use a segmented control to switch between Week and Month. | switch between two views; joined buttons; day week month buttons
keyboard | On-screen keyboard | The keyboard that slides up when you type. It covers half the screen. | Move the form up so the on-screen keyboard does not cover the field. | keyboard covers it; typing hides the button; number keyboard
notification | Push notification | A message from an app that shows even when the app is closed. | Send a push notification when the plant needs water, at most once a day. | message on the lock screen; phone alert; popup from the app; reminder
widget | Widget | A small piece of your app that lives on the home screen. | Design a small widget that shows the next plant to water. | thing on the home screen; mini app; home screen box
`,
  gestures: `
tap | Tap | One quick touch. The phone version of a click. | Open the photo on a tap. | touch; press; click on the phone
doubletap | Double tap | Two quick touches. Often zooms or likes. | Like the photo on a double tap, with a heart that pops. | tap twice; instagram like; two taps
longpress | Long press | Holding a finger still until something opens. | Show the menu on a long press, after 500ms. | hold down; press and hold; keep your finger on it
swipe | Swipe | A quick flick in one direction. | Swipe left on a row to show Delete. | slide my finger; flick; slide to delete; tinder thing
drag | Drag and drop | Holding a thing, moving it, letting go. | Let people reorder the list with drag and drop. | move it around; pick it up; reorder; slide it to another place
pinch | Pinch to zoom | Moving two fingers apart or together. | Add pinch to zoom on the product photo. | two fingers; zoom in on the picture; spread fingers
pull | Pull to refresh | Pulling a list down to load the newest items. | Add pull to refresh to the message list. | pull down to update; drag down; refresh on the phone
edge | Edge swipe | Swiping in from the side of the screen to go back. | Do not put sliders at the edge. They fight with the edge swipe. | swipe back; go back from the side; side swipe
momentum | Momentum | The list keeps moving after you let go, then slows down. | Keep the native momentum scrolling. Do not replace it. | keeps sliding; keeps scrolling after i let go; glides
rubberband | Rubber band effect | The stretch you feel when you scroll past the end. | Turn off the rubber band effect on the map, but keep it on lists. | bounces at the end; stretchy scroll; overscroll; pulls back
touchtarget | Touch target | The area a finger can hit. Aim for 44 points or more. | Give every icon a touch target of at least 44 by 44 points. | too small to tap; hard to press; fat finger; hit area
`,
  release: `
native | Native app | Built with the phone maker's own tools: Swift for iPhone, Kotlin for Android. | Is there anything here that needs a native app, or is a website enough? | real app; iphone app; made for the phone; swift
crossplatform | Cross-platform | One codebase that runs on both iPhone and Android. | Build it cross-platform with React Native or Flutter. | works on both; android and iphone; write once; flutter
pwa | Progressive web app (PWA) | A website that can be installed and opened like an app. | Turn this site into a PWA with an icon and offline support. | add to home screen; website as an app; installable site
simulator | Simulator | A pretend phone on your computer. | Run it in the simulator as an iPhone SE, the smallest screen. | fake phone; phone on my computer; emulator
beta | Beta test | Letting a small group use it before everyone. On iPhone this goes through TestFlight. | Send this version to beta testers and collect their feedback. | testflight; early version; test group; try it before launch
review | App review | The store checks your app before anyone can download it. | List the reasons this could fail app review. | apple checks it; waiting for apple; approval; rejected
listing | Store listing | Your page in the store: icon, name, screenshots, text. | Write the store listing: a name, a 30 character subtitle and five screenshots. | app store page; screenshots and description; store description
version | Version number | A label such as 2.1.0. Big, small and fix changes move different numbers. | Raise the version number to 1.3.0, because we added a feature. | 1.0.2; which version; update number; semver
buildnumber | Build number | A counter that goes up with every upload, even for the same version. | The upload was refused. Raise the build number and try again. | number in brackets; upload number
signing | Code signing | A digital seal that proves the app came from you and was not changed. | Fix the code signing error in Xcode. | certificate; provisioning profile; signature error; cannot install
permissionp | Permission prompt | The question before an app may use the camera, location or contacts. | Ask for the camera only when someone taps Scan, and say why first. | allow camera; allow location popup; access to photos; ask to use
iap | In-app purchase | Paying for something inside the app, through the store. | Add an in-app purchase that unlocks unlimited plants. | buy in the app; subscription; unlock; pro version
rollout | Phased rollout | Giving an update to a few percent of people each day. | Use a phased rollout and stop it if crashes go up. | slowly to everyone; some people get it first; gradual update
crashreport | Crash report | A record sent back when the app dies. | Read this crash report and find the line in our code. | why it closed; app keeps closing; crash log
`,
  desktop: `
window | Window | The box an app lives in. | Remember the size and place of the window between launches. | box of the app; program window; frame
titlebar | Title bar | The strip on top that you drag the window by. | Hide the title bar text but keep the window draggable. | top strip; close minimize buttons; the bar i drag
menubar | Menu bar | File, Edit, View and the rest. | Add an Export item to the File menu in the menu bar. | file edit view; top menu; menus at the top
shortcut | Keyboard shortcut | Keys that do something faster than the mouse. | Add a keyboard shortcut: Command S saves. | hotkey; ctrl s; key combination; cmd something
tray | Tray icon | A tiny icon near the clock for apps that run quietly. | Keep the app running with a tray icon when the window is closed. | little icon by the clock; menu bar icon; background app icon
dock | Dock | The row of app icons at the edge of the screen. On Windows it is the taskbar. | Show the number of unread messages on the dock icon. | taskbar; icons at the bottom; app row; badge on the app icon
installer | Installer | The file that puts an app on your computer. | Make an installer for Mac and one for Windows. | setup file; exe; dmg; download to install
electron | Electron | A way to build desktop apps from web code. | Wrap this web app in Electron, or suggest something lighter. | turn my website into a desktop app; web app as a program; tauri
extensionb | Browser extension | A small add-on that gives the browser a new ability. | Build a browser extension that saves the current page to my list. | chrome extension; plugin; add on; thing in the toolbar
popup | Extension popup | The little panel that opens from the extension's icon. | Show the last five saved pages in the extension popup. | small window from the icon; panel under the extension
contentscript | Content script | The part of an extension that can read and change the page you are on. | Write a content script that hides the comments on this site. | changes the website; runs on the page; adds a button to a site
manifestb | Manifest | The file that says what an extension is called and what it may touch. | Ask for as few permissions as you can in the manifest. | manifest.json; permissions file; extension settings
autoupdate | Auto update | The app gets its own new version. | Add auto update that installs when the app is closed. | updates itself; new version by itself; restart to update
`,
}
