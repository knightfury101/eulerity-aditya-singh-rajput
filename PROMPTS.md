# PROMPTS.md

This file contains a log of messages sent to AI tools during development.

## Context

For this project, I used AI tools as a development assistant while building a React + TypeScript pet gallery application.

My usual front-end stack is Next.js with Tailwind CSS and shadcn/ui. I am more comfortable with that setup because Next.js includes file-based routing, Tailwind makes styling fast, and shadcn provides editable components.

But, this assignment specifically required React, TypeScript, styled-components, react-router-dom, custom hooks, persistent selection state, sorting, searching, pagination, and image downloading behavior. Because I never got the opportunity to work with styled-components and how to work with download functioanlity, I used AI to help me with this and how can I approach this part of the assignment.

---

## Prompt 1: Choosing the project structure

Currently, I am using Next.js, Tailwind CSS, and shadcn/ui. For this assignment I need to use React Router and styled-components instead with React and TypeScript.

Can you help in migrating this to React + TypeScript + Vite with styled-components.

---

## Prompt 2: Understanding styled-components

These are the classes I wrote in TailwindCSS and I want you to write the same classes but in styled-compoenents. Also, tell me how can I make this project responsive to different screen sizes as well.

---

## Prompt 3: TypeScript theme typing

How can I apply global themes and global styles for this because I need to create some other routes as well.

---

## Prompt 4: Custom hook for fetching pets

I am able to succesfully fetch the pets name using a single useEffect, but I am required to use a custom hook. This is how the pets object looks like and I want you to help me design a custom React hook called usePets. I want this hook to store the pet list, handle the error, loading and empty state and tell me how can I render all of that on the UI

---

## Prompt 5: Pagination approach

How can I implement in-memory pagination. I don't want to use cursor pagination or page pagination.

---

## Prompt 6: React Context implementation

Fix this selection context because write now it is de-selecting the image when I click on the image.

---

## Prompt 7: Understanding Selection Context

Why have you used Set here? What is the purpose?

---

## Prompt 8: React Router dynamic route

Okay, since the routing is done, help me figure out how to handle 404 Not Found page routing.

---

## Prompt 9: Detail page lookup

Okay, now that I am getting everything on the UI what I want is that when I click on any pet, I want a modal or a card to popup with correct route. I dont want to redirect user to some page, I want to keep them in the same home page.

---

## Prompt 10: Downloading selected images

Selection and sorting are done. How can I allow users to download multiple images as a zip file. Which library should I use? Also, write a small boilerplate function for that.

---

## Prompt 11: JSZip implementation

Can you help me implement selected image downloading using JSZip

---

## Prompt 12: Responsive gallery layout

Okay, now that I am able to see the UI and sorting and searching and filtering are working, how can I make this app responsive using styled components

---

## Prompt 13: About page content

I created an about me page, I want same styling for that page as well. and I want the same styling for 404 not found page.

---

## Prompt 14: Code review against assignment requirements

Is it possible to make my code a little bit modular? Just go through it once. Also, I dont like the div soup that I am maintaining here, how can I make it more understandable and user friendly.

---

## Prompt 15: README guidance

Help me write a clear README for this project.
