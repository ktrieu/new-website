---
title: Selfhosting without going crazy
subtitle: OK, maybe a little crazy
date: 2026-12-02
layout: blogpost.njk
---

I remember the day of my first internship when I realized what you could do with your own server. I was struggling to deploy some small utility via AWS Elastic Beanstalk when my boss came over. In a state of despair I said "I wish I could just run the commands myself", to which he said, "you can just do that". 

A computer just hanging out all the time for you to run whatever you want? On the Internet?

It has all been downhill from there.

I've spent a lot of time over the years trying to find a good way to self host my projects on a VPS. There are a lot of good pieces to use and resources explaining them but it's surprisingly difficult to find one thing linking everything together, at least for my requirements:

- Just one machine, downtime OK (a little)
- Multiple projects in multiple repos
- Backend services
- Static HTML/JS sites
- SPAs
- Postgres
- Automated (ish deploys) with secrets I can access on multiple machines
- HTTPs renewal
- Not spending a lot of money

So, here's a self hosting setup I'm happy with. For now. We'll see what happens next year.

tl;dr use GitHub Actions to build your projects, Docker Compose to run them, setup Traefik route Internet traffic to your containers and use Ansible to automate everything.

## GitHub Actions

In a previous iteration of this setup I would pull my backend projects to my deploy machine and use Docker Context over SSH to build the images on the VPS. 

This is very slow, especially when your compute purchasing strategy is "as cheap as possible”. It also leads to inscrutable errors from the Docker build if you get it wrong with a 10 min iteration time.

If there's one thing you take away it's that you should really avoid building your projects on the VPS. Microsoft Azure spent approximately a trillion dollars on building a cloud compute service that sometimes works and it would be a shame to let it go to waste. GitHub Actions is basically free and has a bunch of built-in features around pulling your code and storing the built artifacts. 

You can also configure it to build automatically when you push, which is convenient. In previous iterations, I would set the actions to run on tag, instead of master. I wanted to manually control when new versions got built, and because I didn't want to clutter things with a build for every commit to master. Now that I have a full-time job, there aren't going to be that many commits anyway. Build every commit is fine, and it makes the build truly hands off.

## Build output

If you're building code that needs to run as a service, then the simplest path is that your build output is a Docker image that you can pull on deploy. I used to have a GitLab account only for pushing packages since the GitLab container registry was free. At some point GitHub’s container registry became free too, so now I just use that. 

Static sites that just build to HTML and JS are a bit trickier: you can theoretically build a fresh Nginx Docker image with your files for each site, but I have quite a few and the idea of running six Nginx instances or whatever seems kind of silly. On the complete other side of the spectrum you can upload the built files to S3 (or similar) and serve from there but that costs money and I don't want to have just one AWS Thing to deal with.

Splitting the difference, I have GitHub actions build the static files to a GitHub release, and then I have one Nginx container for all that static sites that includes releases from a bunch of different repos.