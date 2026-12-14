---
title: Securing the home network
world: lab
date: 2026-12-14
summary: Two weeks of security work on my home network, lab servers and household PCs. A compromise hunt and an audit first, then monitoring, a firewall model, automatic patching, one hardening baseline, and the automation that keeps it in place.
featured: false
cover: ./cover.png
coverAlt: Diagram of nested layers of defence. An edge firewall surrounds the network segments, which surround the host firewalls, which surround the machines. Beside the layers are notes on monitoring of security events and device health, on alerting, and on the automation that keeps the setup in place.
tags: ['homelab', 'security', 'monitoring', 'detection-engineering', 'wazuh', 'zabbix', 'automation']
draft: false
---

The [home lab](/lab/home-lab-overview) is where I run real infrastructure and get to break it safely. It's also a cluster of Linux servers on the same network as the household's PCs and laptops. In the first two weeks of December 2026 I went through all of it for security. First I checked whether anything was already wrong. Then I set up monitoring, firewall rules, patching and hardening so that they run without me.

This page is the overview of what changed and how. It leaves out addresses, names and rule details on purpose.

## Checking for compromise first

The first step was read-only. On December 1 I ran a sweep for indicators of compromise across 15 servers, cluster nodes and storage boxes, plus the firewall and my main PC. The collection scripts only read, and the sweep found no indicators. A week later I did a full audit and compromise hunt across the lab. It found no sign of compromise either.

The audit also produced a list of things to tighten, and the fixes for the Linux hosts went in that night, on 20 machines. SSH logins on them were tightened, and so were the kernel settings. Audit rules watch the files an intruder would want to change, such as SSH keys, sudo rules and the password database, and a write to any of them raises an alert. I removed 12 stale login keys from the cluster, turned off file-transfer and discovery services on the network storage, and limited the management interfaces of the cluster nodes and the firewall to a short list of machines.

Every edited file was backed up first, and the fixes were verified from another machine afterwards.

## Monitoring

A hunt can only look at what each machine still remembers, so the lab needed a proper record of its own.

Two open-source systems keep it. [Wazuh](https://wazuh.com) collects logs and security events from the servers and the household PCs. [Zabbix](https://www.zabbix.com) watches health: machines that are down, disks that are filling, services and websites that have stopped answering, certificates close to expiring.

On top of the stock rules there are 374 detections of my own: 218 for activity on the hosts, mapped to MITRE ATT&CK techniques, and 156 for network indicators. A further set reads the firewall logs for things like port scans and sweeps across many hosts. The rules shipped with 888 test cases, all passing.

Threat-intelligence lists refresh daily. Detections and health problems are triaged automatically: each one is investigated and closed with the reasons written down. Only a real incident, or a serious problem that needs my hands, sends me mail, and the rest go into a report twice a day. The firewall can block a hostile outside address for a day; for now that step waits for my approval. Raw logs are kept for a year.

## The firewall model

The network was already split into segments. To control traffic between them, and between machines inside one, I first recorded real traffic and then wrote down the flows the lab needs: which machine talks to which, and why. Generators turn it into rules for three layers: the edge firewall, the host firewall on each Linux server, and the per-VM firewall on the cluster. All three come from one source, so they agree with each other, and the generators have their own tests.

The condition on all of it was not to lock myself out. Every activation ran under a rollback timer, and the timer was cancelled only after a fresh login from an admin machine worked.

Traffic that the model doesn't name is logged and raises a detection. An hourly check compares the live rules with the model. Drift on a host is put back automatically, and drift on the edge firewall is reported and left for a person to decide.

Nothing at home is exposed directly to the internet. Remote access goes through an authenticated gateway.

## Patching and vulnerability response

The four cluster nodes and their 16 Linux guests are patched automatically every day. Restarts were the part that needed care. Before a host is touched, a set of gates decides whether this is a bad moment for it. A host can be put off for three days at most. After the upgrade, the job compares what's running with the state before. The cluster nodes take updates nightly but restart once a week, one at a time, and only when the cluster has full quorum. An urgent fix can bring a restart forward. The two DNS resolvers don't restart together: one goes down only while the other is answering.

On December 9 the vulnerability scan listed 12,446 findings on the servers that the updates available to them would close. Most of that number came from old kernel packages still installed beside the running one. Removing those, along with a few leftover packages, took 13 minutes on 18 servers and needed no restarts. One more server waited for a quiet moment, and then the count was zero.

New flaws get a deadline: a critical or high-severity vulnerability is to be fixed within four hours of its release. A job runs every 15 minutes and combines the scanner's findings with public data on which flaws are being exploited. A flaw that's being exploited gets a compensating control straight away, such as switching off the affected service, without waiting for the patch. Controls that keep the flows in the firewall model and my own admin access go in without asking. Anything that would remove something in use waits for my approval.

## One baseline for each device

The rule is the same for a server, a desktop or a laptop: a hardening script, automatic operating-system updates, and automatic updates for installed applications, on each device that can support them. On the Windows PCs, hardening turns off legacy name resolution, requires signing for file sharing and switches on detailed process logging, which feeds the detections above. My Linux laptop got the equivalent: automatic security updates, a host firewall and audit rules, and it reports to the same monitoring. The baseline doesn't restart a PC by itself. That stays a person's decision.

A baseline that's applied once goes stale, so it's checked. A job tests the devices every three hours, and the twice-daily report shows the result. As I write this, 25 devices pass.

## Certificates

The lab has its own private certificate authority. Each private key is generated on the machine that will use it. The authority's signing key is encrypted, and signing is a step I do by hand. The list of which service holds which certificate is in version control with everything else.

## Self-repair and backups

With this much running on timers, the automation needed watching too. A repair job looks for failed services every five minutes and restarts them, with a limit of three attempts in 24 hours. A watchdog outside the house expects a heartbeat every five minutes and tells me if the lab goes quiet. A device that sends no monitoring data for a day is escalated.

The lab's VMs are backed up weekly. Once a week a job restores one backup into a scratch VM to prove it works. The first clean run was on December 13.

## Cutting the alert noise

All of this is noisy at first. On one day the security monitoring sent me 28 emails in ten hours, and 23 of them came from my own maintenance tooling and one scheduled job. The health monitoring had mailed "Site is down" during restarts that were planned.

Mail about my own work buries the mail that matters. The fix wasn't to turn detections down. Planned work is now registered before it starts: one rule, one machine, a reason, and an end time at most seven days away. Permanent tooling gets its own narrow rule, and that rule's tests include cases that must still alert. Planned restarts open a maintenance window in the health monitoring, and it closes shortly after the host is back.

## How I went about it

A few habits ran through all of it. I collected evidence read-only before changing anything, and took a backup before each change: the file, the firewall's configuration or the VM. Firewall changes ran under rollback timers. The detections, the firewall generators and the alert exceptions all have tests. And it's all in Git, from the firewall model to the audit tooling.

## What it changed

Day to day, patches go on without me, and a new critical flaw has a four-hour clock on it. A report twice a day covers the routine, and mail is kept for things that need a person. Each week a backup has to prove it restores. The baseline check runs every three hours, so a device that slips shows up the same day.
