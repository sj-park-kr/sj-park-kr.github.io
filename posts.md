---
layout: page
title: 전체 글
description: 궁금한 개념부터 골라 읽어 보세요.
permalink: /posts/
wide: true
---

{% if site.goatcounter_url and site.goatcounter_url != "" %}
<p><a class="text-link" href="{{ '/stats/' | relative_url }}">글별 방문 통계 <span aria-hidden="true">↗</span></a></p>
{% endif %}

<ul class="post-list">
  {% for post in site.posts %}
    {% include post-item.html post=post %}
  {% else %}
    <li class="empty-state">첫 개념 노트를 준비하고 있어요.</li>
  {% endfor %}
</ul>
