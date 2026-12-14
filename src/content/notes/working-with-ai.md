---
title: 'Working with AI: what I built and the rules I ended up with'
date: 2026-12-14
kind: essay
tags: ['ai', 'llm', 'automation', 'homelab']
draft: false
summary: 'I build software, run my home lab and design hardware with an AI coding agent, a local model and models inside my own apps. This covers what I have used them for, the working rules I ended up with and the reason for each, and what went wrong on the way.'
---

In June I wrote [Learn AI now](/notes/learn-ai-now), where I said a model was already doing most of my personal technical work. This is the practical follow-up: what I've used the tools for, the rules I ended up with, and what went wrong.

The project pages on this site describe the projects and leave out how the code got written. That's on purpose: I don't want each page to turn into a story about AI. This is the one page where the tools are the subject.

## The tools

There are three kinds. The first is a coding agent, Claude Code. It works in a terminal on my own machines: it reads the code, runs commands and tests, and opens pull requests. For bigger jobs it starts other agents and hands each one a piece of the work. It keeps notes between sessions, including each rule I've given it and the reason for it.

The second is a model that runs at home: Gemma, served by Ollama on a PC with a GPU. It costs nothing per request.

The third is the models inside the apps themselves. One app has a panel that answers questions about the data it collected, and another has a model take a second look at a camera alert.

## What I've used them for

Software first. The three practice apps were built with the agent: [Piano Trainer](/work/piano-trainer), [Guitar Trainer](/work/guitar-trainer) and [Language Trainer](/work/language-trainer), which teaches fifteen languages from one codebase. So were smaller things such as [Screenlate](/work/screenlate), a translation overlay for Windows.

The tools I publish for IT work on mergers and acquisitions were built with the agent too: [SubnetSleuth](/work/subnetsleuth), [Privatrol](/work/privatrol), [TenantShuttle](/work/tenantshuttle) and [HouseGRC](/work/housegrc), which [MNA Tools](/work/mna-tools) brings together. On these, what gets built and why is my decision, and so are the safety rules: read-only access, staying inside the agreed scope, and no overwriting or merging on a move without explicit permission. The agent writes the code and the tests to those rules. I signed off the list of read operations TenantShuttle is allowed to send, and it's tested against cloud accounts I keep for the purpose.

On the hardware side there's [PicoFarm](/work/picofarm), a hydroponics controller, from the firmware and the Android app to the circuit and its hole-by-hole build drawings. And [HomeGuard](/work/homeguard), home security that runs on my own hardware.

Then the home lab. The work described in [Securing the home network](/lab/home-network-security) was done with the agent: the compromise hunt, the detections and their tests, the firewall model, the patching. My conditions were short. Don't break what's running, and don't lock me out.

## Usage limits and long-running agents

On October 19 I hit my weekly usage limit with four agents running at once. Two pieces of work stopped mid-task and stayed stopped for three days.

A few rules came out of that. No more than three agents run at once. Each one reports after each pull request, so a limit can't take unreported work with it. And drafting goes to the local model first: log summaries, first drafts of documentation, boilerplate tests, a first pass over a diff. The agent checks and finishes what comes back. Heavy jobs don't go through the agent either: tests and builds run on a self-hosted runner in the lab, and Language Trainer's voices were recorded on three lab machines in parallel.

The local model has limits of its own. It writes plausible code with wrong details, such as a test with the wrong expected value, so its output gets checked before it's used. Its PC is also out of commission at the moment, so for now the drafting is back with the agent.

The second problem was slower to show. One background agent ran for nine hours and 440 tool calls and used about 909,000 tokens. An agent re-reads its whole context on each step, so the longer it runs, the more each step costs. Now an agent gets one pull request or one milestone. When it finishes, or has run long, it pushes its work in progress and writes a hand-off note of 80 lines at most. A fresh agent picks up from the note.

One failure was a puzzle. A dense hand-wired board for PicoFarm needed re-routing, and two agents tried to reason it out by hand and failed. One hit the output limit in a single long reasoning turn and died with nothing saved. A job like that now gets a search script instead of a derivation, with work-in-progress commits along the way.

Storage has a rule too. In September I found that one project had never been pushed anywhere and lived on one laptop. Since then a project gets a private repository the day it starts and a push after each change, because GitHub is my backup and my record of the work.

## Checking the work

Several mistakes got past a review and were caught by a different kind of check.

The teachers in Piano Trainer and Guitar Trainer speak with voices pre-recorded by a text-to-speech model running locally. Each clip is transcribed back with Whisper to check that it says what the script says. That caught the note A being read as "eye".

When I tried the Ukrainian course in Language Trainer, the teacher asked how I'd say something in Spanish. Stock lines written for the Spanish course had been recorded as written. Since then a fix goes into each language, and each built site is searched for the names of the other languages.

PicoFarm's build drawings passed two full reviews, because the reviews checked the connections and not which way round each part sits. They missed a chip drawn as its mirror image and a relay with two legs swapped. A drawing can be electrically consistent and still tell a beginner to fit a part backwards. A render and an independent audit against the datasheets caught those. Then I started soldering and found two more. Resistors in the drawing didn't line up with the guide, and the drawing showed a board 53 holes wide where mine has 54. I counted from the right edge and soldered twelve parts one hole out. The drawings now show the board the builder is holding.

For circuits, I asked whether a design could be run in simulation instead of only reviewed. On one design, running the part makers' own models found five problems that a design round and a review had both missed. A simulation run is now part of calling a design done.

Rendered pages get looked at, too. On one report, screenshots found five layout bugs that the tests couldn't see.

For the tool that assesses an organisation from the outside, my standing instruction is that I don't care how long it takes: it has to be thorough and it has to be accurate. A finding carries its paper trail, with the evidence, its source and time, and each step marked as measured or inferred. A model rewrites the finding in plain English, but the proof beside it is rendered from the stored evidence and not from the model's wording.

Text needed its own check. Web pages a model drafted for me passed a banned-word test and still read as generated. The tells were structural: no person in the text, slogan headings, "every X, every Y, every Z" lists, card grids all the same size. I don't think generated is a bad thing in itself, but not everyone approves of it, and I prefer a more human look and feel. The pages were rewritten in the first person, and the rules went into a style guide.

## Models inside the systems

In June I [gave an LLM access to my Proxmox cluster](/writeups/proxmox-llm-ops-agent) and wrote down the rule I still use: the model is an untrusted caller, and the limits go outside it. In November [an agent with a shell found a way back into my lab](/writeups/calling-home-through-a-ci-runner) for me after a power cut, which made the same point from the other side.

When I added a vision model to HomeGuard for a second look at camera alerts, asking it about the whole picture didn't work. Showing it each detection box on its own did. Replayed over the stored events, its verdict on each event was right, and it still called one real person a mannequin when shown a single box. So it started out only annotating: the alert goes out at once and the model's line follows.

The newest piece is alert triage for the lab, started the day I'm writing this. I work all day and I'm not going to read and answer each alert, so the lab has to triage itself and interrupt me only for a real incident. Playbooks go first: a playbook names the exact shape of a known activity and the facts that must hold, and it closes an alert's case only if they all do. What's left goes to a model acting as the analyst. It has no tools. It can only ask questions and pick verdicts and actions from fixed lists, and alert text is treated as hostile. Proposed actions pass through guards that don't care who proposed them, and disruptive ones don't run by themselves. I get two reports a day and a mail at once for a real incident. The monitoring's own per-alert mail remains the fallback for when the triage isn't running.

## Mistakes in the lab

On one day the lab's security monitoring sent me 28 emails in ten hours, and 23 of them came from my own maintenance tooling, which the agent runs, and one scheduled job. Mail about my own work buries the mail that matters. The fix wasn't to turn detections down: planned work is now registered before it starts, with a reason and an end time.

Separately, two wait loops the agent left running overnight raised 1,418 alerts on one of my own detections.

The other mistake was about memory. A long session gets summarised to make room. On December 14 the agent spent about 40 minutes working out a fix for a fault on my desktop, ran it and reported it as a new attempt. The same route had been tried the day before and written down as failed. The agent's own account is that the summary kept the task list and dropped the dead ends. Its notes now tell it to read what's recorded on a problem before designing a step.

## What stays with me

What gets built, and why, is my call. So are the safety rules.

In the lab's vulnerability response, a control that keeps services running and my own access intact can go in without asking. One that would remove something in use is mailed to me and waits for approval. The lab's certificate authority signs only when I do it by hand.

Hardware is built by me, at the bench. That's where two of the drawing mistakes turned up.
