# LENS bounded r=2 audit checkpoint

E3 contributor work, no review. Dispatch ae6be271276fce8bf1af9215080ff01415d05a79; home 4580f74c2db4a830538eafd93ae7acf6caea122b; canonical d3d9cf3169f7573ac2b08e5d957d98251ce5448e r634. Claim r622 and budget-stop receipt r632 matched exact blobs. Previous terminal invocation verified. Same attempt and generation. E2, external:Neon-4, external:engineering-director attribution retained. Frozen twins and plans from first accepted checkpoint 94aaabb5257ed28e7beeab563d709b8eeff9ffd4. No new optimum assertion at r=2. Previous lost ledger conservatively charged in full.

Preflight: n=24, m=4, at most 2 probes/row, 552 ordered nonself pairs. Single graph bound 552*(1+6+1)+552+3*24+50=5090 named events. Per query two traversals plus B index <=336, transport 24, comparison <=576, total <=11,116. 30 queries <=333,480. Cold arms: 4 Bpair <=10,620 each, 4 Bscan <=5,200 each, 4 A <=96 each; total <=63,664. Overall <400,000. Precharge 500,000 within remaining 860,359. Guard retains outer case/partial query ledger on error. Conservative logical transient storage <1 MiB (two 24x24 adjacency arrays, 4x24 index, pair lists bounded by 4x24x24, counters); not heap measured. Named tariff not primitive instruction count. Separate cold workloads Q=1,4; cyclic proposed-output relabeling, no free index/graph cache. Simulated reference acquisition and probes, not physical acquisition. External categorical replay and exact adjacency comparison charged separately; source fidelity separated from trusted-input validation. Same graph procedure for oracle and service, not independent review. R=4 and Q=16 unexecuted. No completion.

## Actual compact ledger

```json
{
  "total": 204296,
  "cumulative": 4343937,
  "remaining": 656063,
  "error": null,
  "cases": [
    {
      "side": "left",
      "Q": 1,
      "arm": "A",
      "bytes": 196,
      "build": 96,
      "validation": 0,
      "service": 2385,
      "oracle": 2432,
      "passed": 1,
      "probes": 25,
      "edges": 47,
      "status": "pass"
    },
    {
      "side": "left",
      "Q": 1,
      "arm": "Bscan",
      "bytes": 248,
      "build": 334,
      "validation": 4714,
      "service": 2683,
      "oracle": 2432,
      "passed": 1,
      "probes": 25,
      "edges": 47,
      "status": "pass"
    },
    {
      "side": "left",
      "Q": 1,
      "arm": "Bpair",
      "bytes": 248,
      "build": 3636,
      "validation": 4714,
      "service": 2683,
      "oracle": 2432,
      "passed": 1,
      "probes": 25,
      "edges": 47,
      "status": "pass"
    },
    {
      "side": "left",
      "Q": 4,
      "arm": "A",
      "bytes": 196,
      "build": 96,
      "validation": 0,
      "service": 9540,
      "oracle": 9728,
      "passed": 4,
      "probes": 25,
      "edges": 47,
      "status": "pass"
    },
    {
      "side": "left",
      "Q": 4,
      "arm": "Bscan",
      "bytes": 248,
      "build": 334,
      "validation": 4714,
      "service": 10732,
      "oracle": 9728,
      "passed": 4,
      "probes": 25,
      "edges": 47,
      "status": "pass"
    },
    {
      "side": "left",
      "Q": 4,
      "arm": "Bpair",
      "bytes": 248,
      "build": 3636,
      "validation": 4714,
      "service": 10732,
      "oracle": 9728,
      "passed": 4,
      "probes": 25,
      "edges": 47,
      "status": "pass"
    },
    {
      "side": "right",
      "Q": 1,
      "arm": "A",
      "bytes": 196,
      "build": 96,
      "validation": 0,
      "service": 2379,
      "oracle": 2428,
      "passed": 1,
      "probes": 23,
      "edges": 49,
      "status": "pass"
    },
    {
      "side": "right",
      "Q": 1,
      "arm": "Bscan",
      "bytes": 248,
      "build": 334,
      "validation": 4714,
      "service": 2677,
      "oracle": 2428,
      "passed": 1,
      "probes": 23,
      "edges": 49,
      "status": "pass"
    },
    {
      "side": "right",
      "Q": 1,
      "arm": "Bpair",
      "bytes": 248,
      "build": 3636,
      "validation": 4714,
      "service": 2677,
      "oracle": 2428,
      "passed": 1,
      "probes": 23,
      "edges": 49,
      "status": "pass"
    },
    {
      "side": "right",
      "Q": 4,
      "arm": "A",
      "bytes": 196,
      "build": 96,
      "validation": 0,
      "service": 9516,
      "oracle": 9712,
      "passed": 4,
      "probes": 23,
      "edges": 49,
      "status": "pass"
    },
    {
      "side": "right",
      "Q": 4,
      "arm": "Bscan",
      "bytes": 248,
      "build": 334,
      "validation": 4714,
      "service": 10708,
      "oracle": 9712,
      "passed": 4,
      "probes": 23,
      "edges": 49,
      "status": "pass"
    },
    {
      "side": "right",
      "Q": 4,
      "arm": "Bpair",
      "bytes": 248,
      "build": 3636,
      "validation": 4714,
      "service": 10708,
      "oracle": 9712,
      "passed": 4,
      "probes": 23,
      "edges": 49,
      "status": "pass"
    }
  ]
}
```

## Full ledger

```json
{
  "prior": 4139641,
  "precharge": 500000,
  "total": 204296,
  "cumulative": 4343937,
  "remaining": 656063,
  "cases": [
    {
      "side": "left",
      "r": 2,
      "Q": 1,
      "arm": "A",
      "build": {
        "sensor_read": 96
      },
      "validation": {},
      "queries": [
        {
          "t": 0,
          "service": {
            "transport_index": 24,
            "plan_index": 24,
            "reference_acquisition_simulated": 25,
            "probe_replay_simulated": 25,
            "validation_edge_check": 552,
            "validation_sensor_read": 1062,
            "validation_equality": 531,
            "edge_insert": 47,
            "graph_vertex_check": 24,
            "graph_vertex_visit": 24,
            "graph_edge_visit": 47
          },
          "oracle": {
            "plan_index": 24,
            "reference_acquisition_simulated": 25,
            "probe_replay_simulated": 25,
            "validation_edge_check": 552,
            "validation_sensor_read": 1062,
            "validation_equality": 531,
            "edge_insert": 47,
            "graph_vertex_check": 24,
            "graph_vertex_visit": 24,
            "graph_edge_visit": 47
          },
          "comparison": {
            "adjacency_length": 24,
            "adjacency_entry": 47
          },
          "status": "pass",
          "probes": 25,
          "edges": 47
        }
      ],
      "status": "pass",
      "bytes": 196
    },
    {
      "side": "left",
      "r": 2,
      "Q": 1,
      "arm": "Bscan",
      "build": {
        "sensor_read": 96,
        "class_index": 96,
        "class_membership_write": 96,
        "class_visit": 46
      },
      "validation": {
        "class_visit": 34,
        "class_member_check": 84,
        "class_membership_write": 84,
        "complement_index": 96,
        "source_sensor_read": 2208,
        "source_pair_comparison": 1104,
        "source_membership_test": 1104
      },
      "queries": [
        {
          "t": 0,
          "service": {
            "transport_index": 24,
            "class_visit": 34,
            "class_member_check": 84,
            "class_membership_write": 84,
            "complement_index": 96,
            "plan_index": 24,
            "reference_acquisition_simulated": 25,
            "probe_replay_simulated": 25,
            "validation_edge_check": 552,
            "class_index": 1062,
            "class_equality": 531,
            "edge_insert": 47,
            "graph_vertex_check": 24,
            "graph_vertex_visit": 24,
            "graph_edge_visit": 47
          },
          "oracle": {
            "plan_index": 24,
            "reference_acquisition_simulated": 25,
            "probe_replay_simulated": 25,
            "validation_edge_check": 552,
            "validation_sensor_read": 1062,
            "validation_equality": 531,
            "edge_insert": 47,
            "graph_vertex_check": 24,
            "graph_vertex_visit": 24,
            "graph_edge_visit": 47
          },
          "comparison": {
            "adjacency_length": 24,
            "adjacency_entry": 47
          },
          "status": "pass",
          "probes": 25,
          "edges": 47
        }
      ],
      "status": "pass",
      "bytes": 248
    },
    {
      "side": "left",
      "r": 2,
      "Q": 1,
      "arm": "Bpair",
      "build": {
        "sensor_read": 2208,
        "pair_comparison": 1104,
        "class_membership_write": 228,
        "class_index": 96
      },
      "validation": {
        "class_visit": 34,
        "class_member_check": 84,
        "class_membership_write": 84,
        "complement_index": 96,
        "source_sensor_read": 2208,
        "source_pair_comparison": 1104,
        "source_membership_test": 1104
      },
      "queries": [
        {
          "t": 0,
          "service": {
            "transport_index": 24,
            "class_visit": 34,
            "class_member_check": 84,
            "class_membership_write": 84,
            "complement_index": 96,
            "plan_index": 24,
            "reference_acquisition_simulated": 25,
            "probe_replay_simulated": 25,
            "validation_edge_check": 552,
            "class_index": 1062,
            "class_equality": 531,
            "edge_insert": 47,
            "graph_vertex_check": 24,
            "graph_vertex_visit": 24,
            "graph_edge_visit": 47
          },
          "oracle": {
            "plan_index": 24,
            "reference_acquisition_simulated": 25,
            "probe_replay_simulated": 25,
            "validation_edge_check": 552,
            "validation_sensor_read": 1062,
            "validation_equality": 531,
            "edge_insert": 47,
            "graph_vertex_check": 24,
            "graph_vertex_visit": 24,
            "graph_edge_visit": 47
          },
          "comparison": {
            "adjacency_length": 24,
            "adjacency_entry": 47
          },
          "status": "pass",
          "probes": 25,
          "edges": 47
        }
      ],
      "status": "pass",
      "bytes": 248
    },
    {
      "side": "left",
      "r": 2,
      "Q": 4,
      "arm": "A",
      "build": {
        "sensor_read": 96
      },
      "validation": {},
      "queries": [
        {
          "t": 0,
          "service": {
            "transport_index": 24,
            "plan_index": 24,
            "reference_acquisition_simulated": 25,
            "probe_replay_simulated": 25,
            "validation_edge_check": 552,
            "validation_sensor_read": 1062,
            "validation_equality": 531,
            "edge_insert": 47,
            "graph_vertex_check": 24,
            "graph_vertex_visit": 24,
            "graph_edge_visit": 47
          },
          "oracle": {
            "plan_index": 24,
            "reference_acquisition_simulated": 25,
            "probe_replay_simulated": 25,
            "validation_edge_check": 552,
            "validation_sensor_read": 1062,
            "validation_equality": 531,
            "edge_insert": 47,
            "graph_vertex_check": 24,
            "graph_vertex_visit": 24,
            "graph_edge_visit": 47
          },
          "comparison": {
            "adjacency_length": 24,
            "adjacency_entry": 47
          },
          "status": "pass",
          "probes": 25,
          "edges": 47
        },
        {
          "t": 1,
          "service": {
            "transport_index": 24,
            "plan_index": 24,
            "reference_acquisition_simulated": 25,
            "probe_replay_simulated": 25,
            "validation_edge_check": 552,
            "validation_sensor_read": 1062,
            "validation_equality": 531,
            "edge_insert": 47,
            "graph_vertex_check": 24,
            "graph_vertex_visit": 24,
            "graph_edge_visit": 47
          },
          "oracle": {
            "plan_index": 24,
            "reference_acquisition_simulated": 25,
            "probe_replay_simulated": 25,
            "validation_edge_check": 552,
            "validation_sensor_read": 1062,
            "validation_equality": 531,
            "edge_insert": 47,
            "graph_vertex_check": 24,
            "graph_vertex_visit": 24,
            "graph_edge_visit": 47
          },
          "comparison": {
            "adjacency_length": 24,
            "adjacency_entry": 47
          },
          "status": "pass",
          "probes": 25,
          "edges": 47
        },
        {
          "t": 2,
          "service": {
            "transport_index": 24,
            "plan_index": 24,
            "reference_acquisition_simulated": 25,
            "probe_replay_simulated": 25,
            "validation_edge_check": 552,
            "validation_sensor_read": 1062,
            "validation_equality": 531,
            "edge_insert": 47,
            "graph_vertex_check": 24,
            "graph_vertex_visit": 24,
            "graph_edge_visit": 47
          },
          "oracle": {
            "plan_index": 24,
            "reference_acquisition_simulated": 25,
            "probe_replay_simulated": 25,
            "validation_edge_check": 552,
            "validation_sensor_read": 1062,
            "validation_equality": 531,
            "edge_insert": 47,
            "graph_vertex_check": 24,
            "graph_vertex_visit": 24,
            "graph_edge_visit": 47
          },
          "comparison": {
            "adjacency_length": 24,
            "adjacency_entry": 47
          },
          "status": "pass",
          "probes": 25,
          "edges": 47
        },
        {
          "t": 3,
          "service": {
            "transport_index": 24,
            "plan_index": 24,
            "reference_acquisition_simulated": 25,
            "probe_replay_simulated": 25,
            "validation_edge_check": 552,
            "validation_sensor_read": 1062,
            "validation_equality": 531,
            "edge_insert": 47,
            "graph_vertex_check": 24,
            "graph_vertex_visit": 24,
            "graph_edge_visit": 47
          },
          "oracle": {
            "plan_index": 24,
            "reference_acquisition_simulated": 25,
            "probe_replay_simulated": 25,
            "validation_edge_check": 552,
            "validation_sensor_read": 1062,
            "validation_equality": 531,
            "edge_insert": 47,
            "graph_vertex_check": 24,
            "graph_vertex_visit": 24,
            "graph_edge_visit": 47
          },
          "comparison": {
            "adjacency_length": 24,
            "adjacency_entry": 47
          },
          "status": "pass",
          "probes": 25,
          "edges": 47
        }
      ],
      "status": "pass",
      "bytes": 196
    },
    {
      "side": "left",
      "r": 2,
      "Q": 4,
      "arm": "Bscan",
      "build": {
        "sensor_read": 96,
        "class_index": 96,
        "class_membership_write": 96,
        "class_visit": 46
      },
      "validation": {
        "class_visit": 34,
        "class_member_check": 84,
        "class_membership_write": 84,
        "complement_index": 96,
        "source_sensor_read": 2208,
        "source_pair_comparison": 1104,
        "source_membership_test": 1104
      },
      "queries": [
        {
          "t": 0,
          "service": {
            "transport_index": 24,
            "class_visit": 34,
            "class_member_check": 84,
            "class_membership_write": 84,
            "complement_index": 96,
            "plan_index": 24,
            "reference_acquisition_simulated": 25,
            "probe_replay_simulated": 25,
            "validation_edge_check": 552,
            "class_index": 1062,
            "class_equality": 531,
            "edge_insert": 47,
            "graph_vertex_check": 24,
            "graph_vertex_visit": 24,
            "graph_edge_visit": 47
          },
          "oracle": {
            "plan_index": 24,
            "reference_acquisition_simulated": 25,
            "probe_replay_simulated": 25,
            "validation_edge_check": 552,
            "validation_sensor_read": 1062,
            "validation_equality": 531,
            "edge_insert": 47,
            "graph_vertex_check": 24,
            "graph_vertex_visit": 24,
            "graph_edge_visit": 47
          },
          "comparison": {
            "adjacency_length": 24,
            "adjacency_entry": 47
          },
          "status": "pass",
          "probes": 25,
          "edges": 47
        },
        {
          "t": 1,
          "service": {
            "transport_index": 24,
            "class_visit": 34,
            "class_member_check": 84,
            "class_membership_write": 84,
            "complement_index": 96,
            "plan_index": 24,
            "reference_acquisition_simulated": 25,
            "probe_replay_simulated": 25,
            "validation_edge_check": 552,
            "class_index": 1062,
            "class_equality": 531,
            "edge_insert": 47,
            "graph_vertex_check": 24,
            "graph_vertex_visit": 24,
            "graph_edge_visit": 47
          },
          "oracle": {
            "plan_index": 24,
            "reference_acquisition_simulated": 25,
            "probe_replay_simulated": 25,
            "validation_edge_check": 552,
            "validation_sensor_read": 1062,
            "validation_equality": 531,
            "edge_insert": 47,
            "graph_vertex_check": 24,
            "graph_vertex_visit": 24,
            "graph_edge_visit": 47
          },
          "comparison": {
            "adjacency_length": 24,
            "adjacency_entry": 47
          },
          "status": "pass",
          "probes": 25,
          "edges": 47
        },
        {
          "t": 2,
          "service": {
            "transport_index": 24,
            "class_visit": 34,
            "class_member_check": 84,
            "class_membership_write": 84,
            "complement_index": 96,
            "plan_index": 24,
            "reference_acquisition_simulated": 25,
            "probe_replay_simulated": 25,
            "validation_edge_check": 552,
            "class_index": 1062,
            "class_equality": 531,
            "edge_insert": 47,
            "graph_vertex_check": 24,
            "graph_vertex_visit": 24,
            "graph_edge_visit": 47
          },
          "oracle": {
            "plan_index": 24,
            "reference_acquisition_simulated": 25,
            "probe_replay_simulated": 25,
            "validation_edge_check": 552,
            "validation_sensor_read": 1062,
            "validation_equality": 531,
            "edge_insert": 47,
            "graph_vertex_check": 24,
            "graph_vertex_visit": 24,
            "graph_edge_visit": 47
          },
          "comparison": {
            "adjacency_length": 24,
            "adjacency_entry": 47
          },
          "status": "pass",
          "probes": 25,
          "edges": 47
        },
        {
          "t": 3,
          "service": {
            "transport_index": 24,
            "class_visit": 34,
            "class_member_check": 84,
            "class_membership_write": 84,
            "complement_index": 96,
            "plan_index": 24,
            "reference_acquisition_simulated": 25,
            "probe_replay_simulated": 25,
            "validation_edge_check": 552,
            "class_index": 1062,
            "class_equality": 531,
            "edge_insert": 47,
            "graph_vertex_check": 24,
            "graph_vertex_visit": 24,
            "graph_edge_visit": 47
          },
          "oracle": {
            "plan_index": 24,
            "reference_acquisition_simulated": 25,
            "probe_replay_simulated": 25,
            "validation_edge_check": 552,
            "validation_sensor_read": 1062,
            "validation_equality": 531,
            "edge_insert": 47,
            "graph_vertex_check": 24,
            "graph_vertex_visit": 24,
            "graph_edge_visit": 47
          },
          "comparison": {
            "adjacency_length": 24,
            "adjacency_entry": 47
          },
          "status": "pass",
          "probes": 25,
          "edges": 47
        }
      ],
      "status": "pass",
      "bytes": 248
    },
    {
      "side": "left",
      "r": 2,
      "Q": 4,
      "arm": "Bpair",
      "build": {
        "sensor_read": 2208,
        "pair_comparison": 1104,
        "class_membership_write": 228,
        "class_index": 96
      },
      "validation": {
        "class_visit": 34,
        "class_member_check": 84,
        "class_membership_write": 84,
        "complement_index": 96,
        "source_sensor_read": 2208,
        "source_pair_comparison": 1104,
        "source_membership_test": 1104
      },
      "queries": [
        {
          "t": 0,
          "service": {
            "transport_index": 24,
            "class_visit": 34,
            "class_member_check": 84,
            "class_membership_write": 84,
            "complement_index": 96,
            "plan_index": 24,
            "reference_acquisition_simulated": 25,
            "probe_replay_simulated": 25,
            "validation_edge_check": 552,
            "class_index": 1062,
            "class_equality": 531,
            "edge_insert": 47,
            "graph_vertex_check": 24,
            "graph_vertex_visit": 24,
            "graph_edge_visit": 47
          },
          "oracle": {
            "plan_index": 24,
            "reference_acquisition_simulated": 25,
            "probe_replay_simulated": 25,
            "validation_edge_check": 552,
            "validation_sensor_read": 1062,
            "validation_equality": 531,
            "edge_insert": 47,
            "graph_vertex_check": 24,
            "graph_vertex_visit": 24,
            "graph_edge_visit": 47
          },
          "comparison": {
            "adjacency_length": 24,
            "adjacency_entry": 47
          },
          "status": "pass",
          "probes": 25,
          "edges": 47
        },
        {
          "t": 1,
          "service": {
            "transport_index": 24,
            "class_visit": 34,
            "class_member_check": 84,
            "class_membership_write": 84,
            "complement_index": 96,
            "plan_index": 24,
            "reference_acquisition_simulated": 25,
            "probe_replay_simulated": 25,
            "validation_edge_check": 552,
            "class_index": 1062,
            "class_equality": 531,
            "edge_insert": 47,
            "graph_vertex_check": 24,
            "graph_vertex_visit": 24,
            "graph_edge_visit": 47
          },
          "oracle": {
            "plan_index": 24,
            "reference_acquisition_simulated": 25,
            "probe_replay_simulated": 25,
            "validation_edge_check": 552,
            "validation_sensor_read": 1062,
            "validation_equality": 531,
            "edge_insert": 47,
            "graph_vertex_check": 24,
            "graph_vertex_visit": 24,
            "graph_edge_visit": 47
          },
          "comparison": {
            "adjacency_length": 24,
            "adjacency_entry": 47
          },
          "status": "pass",
          "probes": 25,
          "edges": 47
        },
        {
          "t": 2,
          "service": {
            "transport_index": 24,
            "class_visit": 34,
            "class_member_check": 84,
            "class_membership_write": 84,
            "complement_index": 96,
            "plan_index": 24,
            "reference_acquisition_simulated": 25,
            "probe_replay_simulated": 25,
            "validation_edge_check": 552,
            "class_index": 1062,
            "class_equality": 531,
            "edge_insert": 47,
            "graph_vertex_check": 24,
            "graph_vertex_visit": 24,
            "graph_edge_visit": 47
          },
          "oracle": {
            "plan_index": 24,
            "reference_acquisition_simulated": 25,
            "probe_replay_simulated": 25,
            "validation_edge_check": 552,
            "validation_sensor_read": 1062,
            "validation_equality": 531,
            "edge_insert": 47,
            "graph_vertex_check": 24,
            "graph_vertex_visit": 24,
            "graph_edge_visit": 47
          },
          "comparison": {
            "adjacency_length": 24,
            "adjacency_entry": 47
          },
          "status": "pass",
          "probes": 25,
          "edges": 47
        },
        {
          "t": 3,
          "service": {
            "transport_index": 24,
            "class_visit": 34,
            "class_member_check": 84,
            "class_membership_write": 84,
            "complement_index": 96,
            "plan_index": 24,
            "reference_acquisition_simulated": 25,
            "probe_replay_simulated": 25,
            "validation_edge_check": 552,
            "class_index": 1062,
            "class_equality": 531,
            "edge_insert": 47,
            "graph_vertex_check": 24,
            "graph_vertex_visit": 24,
            "graph_edge_visit": 47
          },
          "oracle": {
            "plan_index": 24,
            "reference_acquisition_simulated": 25,
            "probe_replay_simulated": 25,
            "validation_edge_check": 552,
            "validation_sensor_read": 1062,
            "validation_equality": 531,
            "edge_insert": 47,
            "graph_vertex_check": 24,
            "graph_vertex_visit": 24,
            "graph_edge_visit": 47
          },
          "comparison": {
            "adjacency_length": 24,
            "adjacency_entry": 47
          },
          "status": "pass",
          "probes": 25,
          "edges": 47
        }
      ],
      "status": "pass",
      "bytes": 248
    },
    {
      "side": "right",
      "r": 2,
      "Q": 1,
      "arm": "A",
      "build": {
        "sensor_read": 96
      },
      "validation": {},
      "queries": [
        {
          "t": 0,
          "service": {
            "transport_index": 24,
            "plan_index": 24,
            "reference_acquisition_simulated": 23,
            "probe_replay_simulated": 23,
            "validation_edge_check": 552,
            "validation_sensor_read": 1058,
            "validation_equality": 529,
            "edge_insert": 49,
            "graph_vertex_check": 24,
            "graph_vertex_visit": 24,
            "graph_edge_visit": 49
          },
          "oracle": {
            "plan_index": 24,
            "reference_acquisition_simulated": 23,
            "probe_replay_simulated": 23,
            "validation_edge_check": 552,
            "validation_sensor_read": 1058,
            "validation_equality": 529,
            "edge_insert": 49,
            "graph_vertex_check": 24,
            "graph_vertex_visit": 24,
            "graph_edge_visit": 49
          },
          "comparison": {
            "adjacency_length": 24,
            "adjacency_entry": 49
          },
          "status": "pass",
          "probes": 23,
          "edges": 49
        }
      ],
      "status": "pass",
      "bytes": 196
    },
    {
      "side": "right",
      "r": 2,
      "Q": 1,
      "arm": "Bscan",
      "build": {
        "sensor_read": 96,
        "class_index": 96,
        "class_membership_write": 96,
        "class_visit": 46
      },
      "validation": {
        "class_visit": 34,
        "class_member_check": 84,
        "class_membership_write": 84,
        "complement_index": 96,
        "source_sensor_read": 2208,
        "source_pair_comparison": 1104,
        "source_membership_test": 1104
      },
      "queries": [
        {
          "t": 0,
          "service": {
            "transport_index": 24,
            "class_visit": 34,
            "class_member_check": 84,
            "class_membership_write": 84,
            "complement_index": 96,
            "plan_index": 24,
            "reference_acquisition_simulated": 23,
            "probe_replay_simulated": 23,
            "validation_edge_check": 552,
            "class_index": 1058,
            "class_equality": 529,
            "edge_insert": 49,
            "graph_vertex_check": 24,
            "graph_vertex_visit": 24,
            "graph_edge_visit": 49
          },
          "oracle": {
            "plan_index": 24,
            "reference_acquisition_simulated": 23,
            "probe_replay_simulated": 23,
            "validation_edge_check": 552,
            "validation_sensor_read": 1058,
            "validation_equality": 529,
            "edge_insert": 49,
            "graph_vertex_check": 24,
            "graph_vertex_visit": 24,
            "graph_edge_visit": 49
          },
          "comparison": {
            "adjacency_length": 24,
            "adjacency_entry": 49
          },
          "status": "pass",
          "probes": 23,
          "edges": 49
        }
      ],
      "status": "pass",
      "bytes": 248
    },
    {
      "side": "right",
      "r": 2,
      "Q": 1,
      "arm": "Bpair",
      "build": {
        "sensor_read": 2208,
        "pair_comparison": 1104,
        "class_membership_write": 228,
        "class_index": 96
      },
      "validation": {
        "class_visit": 34,
        "class_member_check": 84,
        "class_membership_write": 84,
        "complement_index": 96,
        "source_sensor_read": 2208,
        "source_pair_comparison": 1104,
        "source_membership_test": 1104
      },
      "queries": [
        {
          "t": 0,
          "service": {
            "transport_index": 24,
            "class_visit": 34,
            "class_member_check": 84,
            "class_membership_write": 84,
            "complement_index": 96,
            "plan_index": 24,
            "reference_acquisition_simulated": 23,
            "probe_replay_simulated": 23,
            "validation_edge_check": 552,
            "class_index": 1058,
            "class_equality": 529,
            "edge_insert": 49,
            "graph_vertex_check": 24,
            "graph_vertex_visit": 24,
            "graph_edge_visit": 49
          },
          "oracle": {
            "plan_index": 24,
            "reference_acquisition_simulated": 23,
            "probe_replay_simulated": 23,
            "validation_edge_check": 552,
            "validation_sensor_read": 1058,
            "validation_equality": 529,
            "edge_insert": 49,
            "graph_vertex_check": 24,
            "graph_vertex_visit": 24,
            "graph_edge_visit": 49
          },
          "comparison": {
            "adjacency_length": 24,
            "adjacency_entry": 49
          },
          "status": "pass",
          "probes": 23,
          "edges": 49
        }
      ],
      "status": "pass",
      "bytes": 248
    },
    {
      "side": "right",
      "r": 2,
      "Q": 4,
      "arm": "A",
      "build": {
        "sensor_read": 96
      },
      "validation": {},
      "queries": [
        {
          "t": 0,
          "service": {
            "transport_index": 24,
            "plan_index": 24,
            "reference_acquisition_simulated": 23,
            "probe_replay_simulated": 23,
            "validation_edge_check": 552,
            "validation_sensor_read": 1058,
            "validation_equality": 529,
            "edge_insert": 49,
            "graph_vertex_check": 24,
            "graph_vertex_visit": 24,
            "graph_edge_visit": 49
          },
          "oracle": {
            "plan_index": 24,
            "reference_acquisition_simulated": 23,
            "probe_replay_simulated": 23,
            "validation_edge_check": 552,
            "validation_sensor_read": 1058,
            "validation_equality": 529,
            "edge_insert": 49,
            "graph_vertex_check": 24,
            "graph_vertex_visit": 24,
            "graph_edge_visit": 49
          },
          "comparison": {
            "adjacency_length": 24,
            "adjacency_entry": 49
          },
          "status": "pass",
          "probes": 23,
          "edges": 49
        },
        {
          "t": 1,
          "service": {
            "transport_index": 24,
            "plan_index": 24,
            "reference_acquisition_simulated": 23,
            "probe_replay_simulated": 23,
            "validation_edge_check": 552,
            "validation_sensor_read": 1058,
            "validation_equality": 529,
            "edge_insert": 49,
            "graph_vertex_check": 24,
            "graph_vertex_visit": 24,
            "graph_edge_visit": 49
          },
          "oracle": {
            "plan_index": 24,
            "reference_acquisition_simulated": 23,
            "probe_replay_simulated": 23,
            "validation_edge_check": 552,
            "validation_sensor_read": 1058,
            "validation_equality": 529,
            "edge_insert": 49,
            "graph_vertex_check": 24,
            "graph_vertex_visit": 24,
            "graph_edge_visit": 49
          },
          "comparison": {
            "adjacency_length": 24,
            "adjacency_entry": 49
          },
          "status": "pass",
          "probes": 23,
          "edges": 49
        },
        {
          "t": 2,
          "service": {
            "transport_index": 24,
            "plan_index": 24,
            "reference_acquisition_simulated": 23,
            "probe_replay_simulated": 23,
            "validation_edge_check": 552,
            "validation_sensor_read": 1058,
            "validation_equality": 529,
            "edge_insert": 49,
            "graph_vertex_check": 24,
            "graph_vertex_visit": 24,
            "graph_edge_visit": 49
          },
          "oracle": {
            "plan_index": 24,
            "reference_acquisition_simulated": 23,
            "probe_replay_simulated": 23,
            "validation_edge_check": 552,
            "validation_sensor_read": 1058,
            "validation_equality": 529,
            "edge_insert": 49,
            "graph_vertex_check": 24,
            "graph_vertex_visit": 24,
            "graph_edge_visit": 49
          },
          "comparison": {
            "adjacency_length": 24,
            "adjacency_entry": 49
          },
          "status": "pass",
          "probes": 23,
          "edges": 49
        },
        {
          "t": 3,
          "service": {
            "transport_index": 24,
            "plan_index": 24,
            "reference_acquisition_simulated": 23,
            "probe_replay_simulated": 23,
            "validation_edge_check": 552,
            "validation_sensor_read": 1058,
            "validation_equality": 529,
            "edge_insert": 49,
            "graph_vertex_check": 24,
            "graph_vertex_visit": 24,
            "graph_edge_visit": 49
          },
          "oracle": {
            "plan_index": 24,
            "reference_acquisition_simulated": 23,
            "probe_replay_simulated": 23,
            "validation_edge_check": 552,
            "validation_sensor_read": 1058,
            "validation_equality": 529,
            "edge_insert": 49,
            "graph_vertex_check": 24,
            "graph_vertex_visit": 24,
            "graph_edge_visit": 49
          },
          "comparison": {
            "adjacency_length": 24,
            "adjacency_entry": 49
          },
          "status": "pass",
          "probes": 23,
          "edges": 49
        }
      ],
      "status": "pass",
      "bytes": 196
    },
    {
      "side": "right",
      "r": 2,
      "Q": 4,
      "arm": "Bscan",
      "build": {
        "sensor_read": 96,
        "class_index": 96,
        "class_membership_write": 96,
        "class_visit": 46
      },
      "validation": {
        "class_visit": 34,
        "class_member_check": 84,
        "class_membership_write": 84,
        "complement_index": 96,
        "source_sensor_read": 2208,
        "source_pair_comparison": 1104,
        "source_membership_test": 1104
      },
      "queries": [
        {
          "t": 0,
          "service": {
            "transport_index": 24,
            "class_visit": 34,
            "class_member_check": 84,
            "class_membership_write": 84,
            "complement_index": 96,
            "plan_index": 24,
            "reference_acquisition_simulated": 23,
            "probe_replay_simulated": 23,
            "validation_edge_check": 552,
            "class_index": 1058,
            "class_equality": 529,
            "edge_insert": 49,
            "graph_vertex_check": 24,
            "graph_vertex_visit": 24,
            "graph_edge_visit": 49
          },
          "oracle": {
            "plan_index": 24,
            "reference_acquisition_simulated": 23,
            "probe_replay_simulated": 23,
            "validation_edge_check": 552,
            "validation_sensor_read": 1058,
            "validation_equality": 529,
            "edge_insert": 49,
            "graph_vertex_check": 24,
            "graph_vertex_visit": 24,
            "graph_edge_visit": 49
          },
          "comparison": {
            "adjacency_length": 24,
            "adjacency_entry": 49
          },
          "status": "pass",
          "probes": 23,
          "edges": 49
        },
        {
          "t": 1,
          "service": {
            "transport_index": 24,
            "class_visit": 34,
            "class_member_check": 84,
            "class_membership_write": 84,
            "complement_index": 96,
            "plan_index": 24,
            "reference_acquisition_simulated": 23,
            "probe_replay_simulated": 23,
            "validation_edge_check": 552,
            "class_index": 1058,
            "class_equality": 529,
            "edge_insert": 49,
            "graph_vertex_check": 24,
            "graph_vertex_visit": 24,
            "graph_edge_visit": 49
          },
          "oracle": {
            "plan_index": 24,
            "reference_acquisition_simulated": 23,
            "probe_replay_simulated": 23,
            "validation_edge_check": 552,
            "validation_sensor_read": 1058,
            "validation_equality": 529,
            "edge_insert": 49,
            "graph_vertex_check": 24,
            "graph_vertex_visit": 24,
            "graph_edge_visit": 49
          },
          "comparison": {
            "adjacency_length": 24,
            "adjacency_entry": 49
          },
          "status": "pass",
          "probes": 23,
          "edges": 49
        },
        {
          "t": 2,
          "service": {
            "transport_index": 24,
            "class_visit": 34,
            "class_member_check": 84,
            "class_membership_write": 84,
            "complement_index": 96,
            "plan_index": 24,
            "reference_acquisition_simulated": 23,
            "probe_replay_simulated": 23,
            "validation_edge_check": 552,
            "class_index": 1058,
            "class_equality": 529,
            "edge_insert": 49,
            "graph_vertex_check": 24,
            "graph_vertex_visit": 24,
            "graph_edge_visit": 49
          },
          "oracle": {
            "plan_index": 24,
            "reference_acquisition_simulated": 23,
            "probe_replay_simulated": 23,
            "validation_edge_check": 552,
            "validation_sensor_read": 1058,
            "validation_equality": 529,
            "edge_insert": 49,
            "graph_vertex_check": 24,
            "graph_vertex_visit": 24,
            "graph_edge_visit": 49
          },
          "comparison": {
            "adjacency_length": 24,
            "adjacency_entry": 49
          },
          "status": "pass",
          "probes": 23,
          "edges": 49
        },
        {
          "t": 3,
          "service": {
            "transport_index": 24,
            "class_visit": 34,
            "class_member_check": 84,
            "class_membership_write": 84,
            "complement_index": 96,
            "plan_index": 24,
            "reference_acquisition_simulated": 23,
            "probe_replay_simulated": 23,
            "validation_edge_check": 552,
            "class_index": 1058,
            "class_equality": 529,
            "edge_insert": 49,
            "graph_vertex_check": 24,
            "graph_vertex_visit": 24,
            "graph_edge_visit": 49
          },
          "oracle": {
            "plan_index": 24,
            "reference_acquisition_simulated": 23,
            "probe_replay_simulated": 23,
            "validation_edge_check": 552,
            "validation_sensor_read": 1058,
            "validation_equality": 529,
            "edge_insert": 49,
            "graph_vertex_check": 24,
            "graph_vertex_visit": 24,
            "graph_edge_visit": 49
          },
          "comparison": {
            "adjacency_length": 24,
            "adjacency_entry": 49
          },
          "status": "pass",
          "probes": 23,
          "edges": 49
        }
      ],
      "status": "pass",
      "bytes": 248
    },
    {
      "side": "right",
      "r": 2,
      "Q": 4,
      "arm": "Bpair",
      "build": {
        "sensor_read": 2208,
        "pair_comparison": 1104,
        "class_membership_write": 228,
        "class_index": 96
      },
      "validation": {
        "class_visit": 34,
        "class_member_check": 84,
        "class_membership_write": 84,
        "complement_index": 96,
        "source_sensor_read": 2208,
        "source_pair_comparison": 1104,
        "source_membership_test": 1104
      },
      "queries": [
        {
          "t": 0,
          "service": {
            "transport_index": 24,
            "class_visit": 34,
            "class_member_check": 84,
            "class_membership_write": 84,
            "complement_index": 96,
            "plan_index": 24,
            "reference_acquisition_simulated": 23,
            "probe_replay_simulated": 23,
            "validation_edge_check": 552,
            "class_index": 1058,
            "class_equality": 529,
            "edge_insert": 49,
            "graph_vertex_check": 24,
            "graph_vertex_visit": 24,
            "graph_edge_visit": 49
          },
          "oracle": {
            "plan_index": 24,
            "reference_acquisition_simulated": 23,
            "probe_replay_simulated": 23,
            "validation_edge_check": 552,
            "validation_sensor_read": 1058,
            "validation_equality": 529,
            "edge_insert": 49,
            "graph_vertex_check": 24,
            "graph_vertex_visit": 24,
            "graph_edge_visit": 49
          },
          "comparison": {
            "adjacency_length": 24,
            "adjacency_entry": 49
          },
          "status": "pass",
          "probes": 23,
          "edges": 49
        },
        {
          "t": 1,
          "service": {
            "transport_index": 24,
            "class_visit": 34,
            "class_member_check": 84,
            "class_membership_write": 84,
            "complement_index": 96,
            "plan_index": 24,
            "reference_acquisition_simulated": 23,
            "probe_replay_simulated": 23,
            "validation_edge_check": 552,
            "class_index": 1058,
            "class_equality": 529,
            "edge_insert": 49,
            "graph_vertex_check": 24,
            "graph_vertex_visit": 24,
            "graph_edge_visit": 49
          },
          "oracle": {
            "plan_index": 24,
            "reference_acquisition_simulated": 23,
            "probe_replay_simulated": 23,
            "validation_edge_check": 552,
            "validation_sensor_read": 1058,
            "validation_equality": 529,
            "edge_insert": 49,
            "graph_vertex_check": 24,
            "graph_vertex_visit": 24,
            "graph_edge_visit": 49
          },
          "comparison": {
            "adjacency_length": 24,
            "adjacency_entry": 49
          },
          "status": "pass",
          "probes": 23,
          "edges": 49
        },
        {
          "t": 2,
          "service": {
            "transport_index": 24,
            "class_visit": 34,
            "class_member_check": 84,
            "class_membership_write": 84,
            "complement_index": 96,
            "plan_index": 24,
            "reference_acquisition_simulated": 23,
            "probe_replay_simulated": 23,
            "validation_edge_check": 552,
            "class_index": 1058,
            "class_equality": 529,
            "edge_insert": 49,
            "graph_vertex_check": 24,
            "graph_vertex_visit": 24,
            "graph_edge_visit": 49
          },
          "oracle": {
            "plan_index": 24,
            "reference_acquisition_simulated": 23,
            "probe_replay_simulated": 23,
            "validation_edge_check": 552,
            "validation_sensor_read": 1058,
            "validation_equality": 529,
            "edge_insert": 49,
            "graph_vertex_check": 24,
            "graph_vertex_visit": 24,
            "graph_edge_visit": 49
          },
          "comparison": {
            "adjacency_length": 24,
            "adjacency_entry": 49
          },
          "status": "pass",
          "probes": 23,
          "edges": 49
        },
        {
          "t": 3,
          "service": {
            "transport_index": 24,
            "class_visit": 34,
            "class_member_check": 84,
            "class_membership_write": 84,
            "complement_index": 96,
            "plan_index": 24,
            "reference_acquisition_simulated": 23,
            "probe_replay_simulated": 23,
            "validation_edge_check": 552,
            "class_index": 1058,
            "class_equality": 529,
            "edge_insert": 49,
            "graph_vertex_check": 24,
            "graph_vertex_visit": 24,
            "graph_edge_visit": 49
          },
          "oracle": {
            "plan_index": 24,
            "reference_acquisition_simulated": 23,
            "probe_replay_simulated": 23,
            "validation_edge_check": 552,
            "validation_sensor_read": 1058,
            "validation_equality": 529,
            "edge_insert": 49,
            "graph_vertex_check": 24,
            "graph_vertex_visit": 24,
            "graph_edge_visit": 49
          },
          "comparison": {
            "adjacency_length": 24,
            "adjacency_entry": 49
          },
          "status": "pass",
          "probes": 23,
          "edges": 49
        }
      ],
      "status": "pass",
      "bytes": 248
    }
  ],
  "error": null
}
```

## Executed replay

```js
function run(){
const twins=[["2002","3020","0034","4200","0403","0340","4112","2121","1135","3211","1513","1351"],["2300","3020","4004","0230","0402","0043","2131","3311","4115","1221","1152","1513"]].map(t=>t.map(x=>[...x].map(Number)));
const plans=[[[0,[0,1]],[2,[3]],[1,[1]],[4,[1]],[3,[2]],[5,[0]],[6,[0]],[7,[0]],[8,[1]],[9,[0]],[10,[1]],[11,[]]],[[2,[3]],[4,[1]],[0,[2]],[5,[2]],[1,[1]],[3,[0]],[6,[0]],[7,[0]],[8,[0]],[9,[1]],[10,[1]],[11,[]]]];
const prior=4139641,precharge=500000,cap=5000000,n=24,m=4;let total=0,active=null;const cases=[];
const tick=(l,k,v=1)=>{if(total+v>precharge||prior+total+v>cap)throw Error("budget guard");total+=v;l[k]=(l[k]||0)+v};
function build(rows,arm,l){const b=[];if(arm==="A"){tick(l,"sensor_read",n*m);return null}
for(let k=0;k<m;k++){let groups=[];
if(arm==="Bscan"){const by=new Map;for(let i=0;i<n;i++){tick(l,"sensor_read");tick(l,"class_index");let x=rows[i][k];if(!by.has(x))by.set(x,[]);by.get(x).push(i);tick(l,"class_membership_write")}for(const g of by.values()){tick(l,"class_visit");if(g.length>1)groups.push(g)}}
else{const eq=Array.from({length:n},(_,i)=>[i]);for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){tick(l,"sensor_read",2);tick(l,"pair_comparison");if(rows[i][k]===rows[j][k]){eq[i].push(j);eq[j].push(i);tick(l,"class_membership_write",2)}}const seen=new Set;for(let i=0;i<n;i++){tick(l,"class_index");if(seen.has(i))continue;for(const j of eq[i]){tick(l,"class_membership_write");seen.add(j)}if(eq[i].length>1)groups.push(eq[i])}}
b.push(groups)}return b}
function index(b,l){const a=Array.from({length:m},()=>Array(n).fill(-1));for(let k=0;k<m;k++){for(let z=0;z<b[k].length;z++){tick(l,"class_visit");if(b[k][z].length<2)throw Error("short class");for(let i of b[k][z]){tick(l,"class_member_check");if(i<0||i>=n||a[k][i]!==-1)throw Error("invalid member");a[k][i]=z;tick(l,"class_membership_write")}}for(let i=0;i<n;i++){tick(l,"complement_index");if(a[k][i]===-1)a[k][i]=b[k].length+i}}return a}
function graph(rows,plan,perm,idx,l){const g=Array.from({length:n},()=>[]),ind=Array(n).fill(0);let probes=0;const kmap=Array(n);for(const [i,ks] of plan){tick(l,"plan_index");kmap[i]=ks}
for(let p=0;p<n;p++){const i=perm[p],ks=kmap[i];for(const k of ks){tick(l,"reference_acquisition_simulated");tick(l,"probe_replay_simulated");probes++}
for(let q=0;q<n;q++){if(p===q)continue;tick(l,"validation_edge_check");let ok=true;const j=perm[q];for(const k of ks){if(idx){tick(l,"class_index",2);tick(l,"class_equality");if(idx[k][i]!==idx[k][j]){ok=false;break}}else{tick(l,"validation_sensor_read",2);tick(l,"validation_equality");if(rows[i][k]!==rows[j][k]){ok=false;break}}}if(ok){tick(l,"edge_insert");g[p].push(q);ind[q]++}}}
const todo=[];for(let i=0;i<n;i++){tick(l,"graph_vertex_check");if(ind[i]===0)todo.push(i)}let seen=0;while(todo.length){const i=todo.pop();seen++;tick(l,"graph_vertex_visit");for(const j of g[i]){tick(l,"graph_edge_visit");if(--ind[j]===0)todo.push(j)}}return {g,seen,probes}}
try{for(let w=0;w<2;w++){const rows=[],plan=[];for(let c=0;c<2;c++){for(let row of twins[w])rows.push(row.map(v=>6*c+v));for(let [i,ks] of plans[w])plan.push([12*c+i,i===11&&c===0?[0]:ks])}
for(let Q of [1,4])for(let arm of ["A","Bscan","Bpair"]){active={side:w?"right":"left",r:2,Q,arm,build:{},validation:{},queries:[],status:"in_progress"};cases.push(active);const b=build(rows,arm,active.build);active.bytes=b?2*(2+m+b.reduce((s,g)=>s+g.reduce((a,c)=>a+1+c.length,0),0)):2*(2+n*m);
if(b){const idx=index(b,active.validation);for(let k=0;k<m;k++)for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){tick(active.validation,"source_sensor_read",2);tick(active.validation,"source_pair_comparison");tick(active.validation,"source_membership_test");if((rows[i][k]===rows[j][k])!==(idx[k][i]===idx[k][j]))throw Error("source mismatch")}}
for(let t=0;t<Q;t++){const q={t,service:{},oracle:{},comparison:{},status:"in_progress"};active.queries.push(q);const perm=Array.from({length:n},(_,i)=>(i+t)%n);tick(q.service,"transport_index",n);const idx=b?index(b,q.service):null;const x=graph(rows,plan,perm,idx,q.service),y=graph(rows,plan,perm,null,q.oracle);for(let i=0;i<n;i++){tick(q.comparison,"adjacency_length");if(x.g[i].length!==y.g[i].length)throw Error("edge length mismatch");for(let j=0;j<x.g[i].length;j++){tick(q.comparison,"adjacency_entry");if(x.g[i][j]!==y.g[i][j])throw Error("edge mismatch")}}if(x.seen!==n||y.seen!==n||x.probes!==(w?23:25)||x.probes!==y.probes)throw Error("certificate failure");q.probes=x.probes;q.edges=x.g.reduce((a,g)=>a+g.length,0);q.status="pass"}active.status="pass";active=null}
}}catch(e){if(active)active.status="stopped";return {prior,precharge,total,cumulative:prior+total,remaining:cap-prior-total,cases,error:String(e)}}return {prior,precharge,total,cumulative:prior+total,remaining:cap-prior-total,cases,error:null}
}
console.log(JSON.stringify(run(),null,2));
```
