# #soc-detections, 2026-02-05

Channel: #soc-detections (C04DETECT)

**Yuki Tanabe** 10:00: the tomcat child rule's tag is T1100, which ATT&CK revoked a long time ago. it should be T1505.003. fixing it when I rewrite the rule, not before, because three dashboards group by that field
  - **Farah Haddad** 10:12: so old alerts stay T1100 forever
  - **Yuki Tanabe** 10:13: yes. anything that joins them has to know
