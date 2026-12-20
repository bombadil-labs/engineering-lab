# LENS final bounded replication checkpoint

Contributor investigation only. Dispatch ae6be271276fce8bf1af9215080ff01415d05a79; home 4580f74c2db4a830538eafd93ae7acf6caea122b; observed coordination 03755c305fb5f5aa21d20feee67f81960c7d696b r639. Same E3 attempt/generation; exact accepted claim r622 and four checkpoint receipt/command blobs checked including r635. Registered scheduler and previous terminal invocation verified. Retain E2, external:Neon-4, external:engineering-director. No independent review. Frozen data and plans from 94aaabb5257ed28e7beeab563d709b8eeff9ffd4. Prior failed run remains fully charged.

Preflight: r4 n48, 2256 ordered pairs; <=2 probes per row. For disjoint copies at most 4*132+36=564 edges (only final empty row has cross-copy outgoing edges). Graph cost <= 7*2256+2*564+3*48+2*96 = 17256; two graphs plus transport, index (<=7*192), and adjacency comparison <= 37000/query. Six queries <=222000. Cold Bpair <=4*1128*3+2*4*1128+3*192=23136 per arm, Bscan <=768, fidelity <=4*1128*4+7*192=19392 each; two of each and A <=384 => <126000 cold. r2 left Q16 costs invariant under cyclic proposed-label permutation: prior per-query service 2385/2683, oracle 2432, comparison 71, and prior cold 96/5048/8350 => <265000. Total bound <613000. Precharge 650000 with durable case/query partial ledger; 656063 remained. Conservative logical state <1 MiB (48x48 arrays, bounded pair lists, no heap/timing claim). Named tariff not every primitive; as before simulated target-reference equality and replay, no physical acquisition, no caching. r4 constructive certificate, not optimum. Right r2 Q16 and r4 Q4/Q16 not attempted. No additional source lookup needed.

## Compact ledger

```json
{
  "prior": 4343937,
  "precharge": 650000,
  "total": 474412,
  "cumulative": 4818349,
  "remaining": 181651,
  "cases": [
    {
      "side": "left",
      "r": 4,
      "Q": 1,
      "arm": "A",
      "bytes": 388,
      "build": 192,
      "validation": 0,
      "service": 9383,
      "oracle": 9335,
      "comparison": 145,
      "passed": 1,
      "probes": 51,
      "edges": 97,
      "status": "pass"
    },
    {
      "side": "left",
      "r": 4,
      "Q": 1,
      "arm": "Bscan",
      "bytes": 484,
      "build": 668,
      "validation": 18644,
      "service": 9979,
      "oracle": 9335,
      "comparison": 145,
      "passed": 1,
      "probes": 51,
      "edges": 97,
      "status": "pass"
    },
    {
      "side": "left",
      "r": 4,
      "Q": 1,
      "arm": "Bpair",
      "bytes": 484,
      "build": 14184,
      "validation": 18644,
      "service": 9979,
      "oracle": 9335,
      "comparison": 145,
      "passed": 1,
      "probes": 51,
      "edges": 97,
      "status": "pass"
    },
    {
      "side": "right",
      "r": 4,
      "Q": 1,
      "arm": "A",
      "bytes": 388,
      "build": 192,
      "validation": 0,
      "service": 9371,
      "oracle": 9323,
      "comparison": 149,
      "passed": 1,
      "probes": 47,
      "edges": 101,
      "status": "pass"
    },
    {
      "side": "right",
      "r": 4,
      "Q": 1,
      "arm": "Bscan",
      "bytes": 484,
      "build": 668,
      "validation": 18644,
      "service": 9967,
      "oracle": 9323,
      "comparison": 149,
      "passed": 1,
      "probes": 47,
      "edges": 101,
      "status": "pass"
    },
    {
      "side": "right",
      "r": 4,
      "Q": 1,
      "arm": "Bpair",
      "bytes": 484,
      "build": 14184,
      "validation": 18644,
      "service": 9967,
      "oracle": 9323,
      "comparison": 149,
      "passed": 1,
      "probes": 47,
      "edges": 101,
      "status": "pass"
    },
    {
      "side": "left",
      "r": 2,
      "Q": 16,
      "arm": "A",
      "bytes": 196,
      "build": 96,
      "validation": 0,
      "service": 38160,
      "oracle": 37776,
      "comparison": 1136,
      "passed": 16,
      "probes": 25,
      "edges": 47,
      "status": "pass"
    },
    {
      "side": "left",
      "r": 2,
      "Q": 16,
      "arm": "Bscan",
      "bytes": 248,
      "build": 334,
      "validation": 4714,
      "service": 42928,
      "oracle": 37776,
      "comparison": 1136,
      "passed": 16,
      "probes": 25,
      "edges": 47,
      "status": "pass"
    },
    {
      "side": "left",
      "r": 2,
      "Q": 16,
      "arm": "Bpair",
      "bytes": 248,
      "build": 3636,
      "validation": 4714,
      "service": 42928,
      "oracle": 37776,
      "comparison": 1136,
      "passed": 16,
      "probes": 25,
      "edges": 47,
      "status": "pass"
    }
  ],
  "error": null
}
```

## Full ledger

```json
{
  "prior": 4343937,
  "precharge": 650000,
  "total": 474412,
  "cumulative": 4818349,
  "remaining": 181651,
  "cases": [
    {
      "side": "left",
      "r": 4,
      "Q": 1,
      "arm": "A",
      "build": {
        "sensor_read": 192
      },
      "validation": {},
      "queries": [
        {
          "k": 0,
          "service": {
            "transport_index": 48,
            "plan_index": 48,
            "reference_acquisition_simulated": 51,
            "probe_replay_simulated": 51,
            "validation_edge_check": 2256,
            "validation_sensor_read": 4426,
            "validation_equality": 2213,
            "edge_insert": 97,
            "graph_vertex_check": 48,
            "graph_vertex_visit": 48,
            "graph_edge_visit": 97
          },
          "oracle": {
            "plan_index": 48,
            "reference_acquisition_simulated": 51,
            "probe_replay_simulated": 51,
            "validation_edge_check": 2256,
            "validation_sensor_read": 4426,
            "validation_equality": 2213,
            "edge_insert": 97,
            "graph_vertex_check": 48,
            "graph_vertex_visit": 48,
            "graph_edge_visit": 97
          },
          "comparison": {
            "adjacency_length": 48,
            "adjacency_entry": 97
          },
          "status": "pass",
          "probes": 51,
          "edges": 97
        }
      ],
      "status": "pass",
      "bytes": 388
    },
    {
      "side": "left",
      "r": 4,
      "Q": 1,
      "arm": "Bscan",
      "build": {
        "sensor_read": 192,
        "class_index": 192,
        "class_membership_write": 192,
        "class_visit": 92
      },
      "validation": {
        "class_visit": 68,
        "class_member_check": 168,
        "class_membership_write": 168,
        "complement_index": 192,
        "source_sensor_read": 9024,
        "source_pair_comparison": 4512,
        "source_membership_test": 4512
      },
      "queries": [
        {
          "k": 0,
          "service": {
            "transport_index": 48,
            "class_visit": 68,
            "class_member_check": 168,
            "class_membership_write": 168,
            "complement_index": 192,
            "plan_index": 48,
            "reference_acquisition_simulated": 51,
            "probe_replay_simulated": 51,
            "validation_edge_check": 2256,
            "class_index": 4426,
            "class_equality": 2213,
            "edge_insert": 97,
            "graph_vertex_check": 48,
            "graph_vertex_visit": 48,
            "graph_edge_visit": 97
          },
          "oracle": {
            "plan_index": 48,
            "reference_acquisition_simulated": 51,
            "probe_replay_simulated": 51,
            "validation_edge_check": 2256,
            "validation_sensor_read": 4426,
            "validation_equality": 2213,
            "edge_insert": 97,
            "graph_vertex_check": 48,
            "graph_vertex_visit": 48,
            "graph_edge_visit": 97
          },
          "comparison": {
            "adjacency_length": 48,
            "adjacency_entry": 97
          },
          "status": "pass",
          "probes": 51,
          "edges": 97
        }
      ],
      "status": "pass",
      "bytes": 484
    },
    {
      "side": "left",
      "r": 4,
      "Q": 1,
      "arm": "Bpair",
      "build": {
        "sensor_read": 9024,
        "pair_comparison": 4512,
        "class_membership_write": 456,
        "class_index": 192
      },
      "validation": {
        "class_visit": 68,
        "class_member_check": 168,
        "class_membership_write": 168,
        "complement_index": 192,
        "source_sensor_read": 9024,
        "source_pair_comparison": 4512,
        "source_membership_test": 4512
      },
      "queries": [
        {
          "k": 0,
          "service": {
            "transport_index": 48,
            "class_visit": 68,
            "class_member_check": 168,
            "class_membership_write": 168,
            "complement_index": 192,
            "plan_index": 48,
            "reference_acquisition_simulated": 51,
            "probe_replay_simulated": 51,
            "validation_edge_check": 2256,
            "class_index": 4426,
            "class_equality": 2213,
            "edge_insert": 97,
            "graph_vertex_check": 48,
            "graph_vertex_visit": 48,
            "graph_edge_visit": 97
          },
          "oracle": {
            "plan_index": 48,
            "reference_acquisition_simulated": 51,
            "probe_replay_simulated": 51,
            "validation_edge_check": 2256,
            "validation_sensor_read": 4426,
            "validation_equality": 2213,
            "edge_insert": 97,
            "graph_vertex_check": 48,
            "graph_vertex_visit": 48,
            "graph_edge_visit": 97
          },
          "comparison": {
            "adjacency_length": 48,
            "adjacency_entry": 97
          },
          "status": "pass",
          "probes": 51,
          "edges": 97
        }
      ],
      "status": "pass",
      "bytes": 484
    },
    {
      "side": "right",
      "r": 4,
      "Q": 1,
      "arm": "A",
      "build": {
        "sensor_read": 192
      },
      "validation": {},
      "queries": [
        {
          "k": 0,
          "service": {
            "transport_index": 48,
            "plan_index": 48,
            "reference_acquisition_simulated": 47,
            "probe_replay_simulated": 47,
            "validation_edge_check": 2256,
            "validation_sensor_read": 4418,
            "validation_equality": 2209,
            "edge_insert": 101,
            "graph_vertex_check": 48,
            "graph_vertex_visit": 48,
            "graph_edge_visit": 101
          },
          "oracle": {
            "plan_index": 48,
            "reference_acquisition_simulated": 47,
            "probe_replay_simulated": 47,
            "validation_edge_check": 2256,
            "validation_sensor_read": 4418,
            "validation_equality": 2209,
            "edge_insert": 101,
            "graph_vertex_check": 48,
            "graph_vertex_visit": 48,
            "graph_edge_visit": 101
          },
          "comparison": {
            "adjacency_length": 48,
            "adjacency_entry": 101
          },
          "status": "pass",
          "probes": 47,
          "edges": 101
        }
      ],
      "status": "pass",
      "bytes": 388
    },
    {
      "side": "right",
      "r": 4,
      "Q": 1,
      "arm": "Bscan",
      "build": {
        "sensor_read": 192,
        "class_index": 192,
        "class_membership_write": 192,
        "class_visit": 92
      },
      "validation": {
        "class_visit": 68,
        "class_member_check": 168,
        "class_membership_write": 168,
        "complement_index": 192,
        "source_sensor_read": 9024,
        "source_pair_comparison": 4512,
        "source_membership_test": 4512
      },
      "queries": [
        {
          "k": 0,
          "service": {
            "transport_index": 48,
            "class_visit": 68,
            "class_member_check": 168,
            "class_membership_write": 168,
            "complement_index": 192,
            "plan_index": 48,
            "reference_acquisition_simulated": 47,
            "probe_replay_simulated": 47,
            "validation_edge_check": 2256,
            "class_index": 4418,
            "class_equality": 2209,
            "edge_insert": 101,
            "graph_vertex_check": 48,
            "graph_vertex_visit": 48,
            "graph_edge_visit": 101
          },
          "oracle": {
            "plan_index": 48,
            "reference_acquisition_simulated": 47,
            "probe_replay_simulated": 47,
            "validation_edge_check": 2256,
            "validation_sensor_read": 4418,
            "validation_equality": 2209,
            "edge_insert": 101,
            "graph_vertex_check": 48,
            "graph_vertex_visit": 48,
            "graph_edge_visit": 101
          },
          "comparison": {
            "adjacency_length": 48,
            "adjacency_entry": 101
          },
          "status": "pass",
          "probes": 47,
          "edges": 101
        }
      ],
      "status": "pass",
      "bytes": 484
    },
    {
      "side": "right",
      "r": 4,
      "Q": 1,
      "arm": "Bpair",
      "build": {
        "sensor_read": 9024,
        "pair_comparison": 4512,
        "class_membership_write": 456,
        "class_index": 192
      },
      "validation": {
        "class_visit": 68,
        "class_member_check": 168,
        "class_membership_write": 168,
        "complement_index": 192,
        "source_sensor_read": 9024,
        "source_pair_comparison": 4512,
        "source_membership_test": 4512
      },
      "queries": [
        {
          "k": 0,
          "service": {
            "transport_index": 48,
            "class_visit": 68,
            "class_member_check": 168,
            "class_membership_write": 168,
            "complement_index": 192,
            "plan_index": 48,
            "reference_acquisition_simulated": 47,
            "probe_replay_simulated": 47,
            "validation_edge_check": 2256,
            "class_index": 4418,
            "class_equality": 2209,
            "edge_insert": 101,
            "graph_vertex_check": 48,
            "graph_vertex_visit": 48,
            "graph_edge_visit": 101
          },
          "oracle": {
            "plan_index": 48,
            "reference_acquisition_simulated": 47,
            "probe_replay_simulated": 47,
            "validation_edge_check": 2256,
            "validation_sensor_read": 4418,
            "validation_equality": 2209,
            "edge_insert": 101,
            "graph_vertex_check": 48,
            "graph_vertex_visit": 48,
            "graph_edge_visit": 101
          },
          "comparison": {
            "adjacency_length": 48,
            "adjacency_entry": 101
          },
          "status": "pass",
          "probes": 47,
          "edges": 101
        }
      ],
      "status": "pass",
      "bytes": 484
    },
    {
      "side": "left",
      "r": 2,
      "Q": 16,
      "arm": "A",
      "build": {
        "sensor_read": 96
      },
      "validation": {},
      "queries": [
        {
          "k": 0,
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
          "k": 1,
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
          "k": 2,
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
          "k": 3,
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
          "k": 4,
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
          "k": 5,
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
          "k": 6,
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
          "k": 7,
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
          "k": 8,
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
          "k": 9,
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
          "k": 10,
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
          "k": 11,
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
          "k": 12,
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
          "k": 13,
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
          "k": 14,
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
          "k": 15,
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
      "Q": 16,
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
          "k": 0,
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
          "k": 1,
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
          "k": 2,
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
          "k": 3,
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
          "k": 4,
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
          "k": 5,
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
          "k": 6,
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
          "k": 7,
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
          "k": 8,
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
          "k": 9,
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
          "k": 10,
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
          "k": 11,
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
          "k": 12,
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
          "k": 13,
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
          "k": 14,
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
          "k": 15,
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
      "Q": 16,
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
          "k": 0,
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
          "k": 1,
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
          "k": 2,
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
          "k": 3,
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
          "k": 4,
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
          "k": 5,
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
          "k": 6,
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
          "k": 7,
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
          "k": 8,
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
          "k": 9,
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
          "k": 10,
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
          "k": 11,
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
          "k": 12,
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
          "k": 13,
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
          "k": 14,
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
          "k": 15,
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
    }
  ],
  "error": null
}
```

## Executed replay

Copy into Node or JS runtime, no external dependencies. This is the exact function executed in the available local JS runtime.

```js
function run(){
const twins=[["2002","3020","0034","4200","0403","0340","4112","2121","1135","3211","1513","1351"],["2300","3020","4004","0230","0402","0043","2131","3311","4115","1221","1152","1513"]].map(t=>t.map(s=>[...s].map(Number)));
const plans=[[[0,[0,1]],[2,[3]],[1,[1]],[4,[1]],[3,[2]],[5,[0]],[6,[0]],[7,[0]],[8,[1]],[9,[0]],[10,[1]],[11,[]]],[[2,[3]],[4,[1]],[0,[2]],[5,[2]],[1,[1]],[3,[0]],[6,[0]],[7,[0]],[8,[0]],[9,[1]],[10,[1]],[11,[]]]];
const prior=4343937,cap=5000000,precharge=650000,cases=[];let total=0,active=null;
function tick(l,k,v=1){if(total+v>precharge||prior+total+v>cap)throw Error("budget guard");total+=v;l[k]=(l[k]||0)+v}
function work(w,r,Q,arm){
 const n=12*r,m=4,rows=[],plan=[];for(let c=0;c<r;c++){for(let row of twins[w])rows.push(row.map(v=>6*c+v));for(let [i,ks] of plans[w])plan.push([12*c+i,i===11&&c<r-1?[0]:ks])}
 active={side:w?"right":"left",r,Q,arm,build:{},validation:{},queries:[],status:"in_progress"};cases.push(active);
 const B=[];let l=active.build;
 if(arm==="A")tick(l,"sensor_read",n*m);else for(let k=0;k<m;k++){
 let groups=[];
 if(arm==="Bscan"){let by=new Map();for(let i=0;i<n;i++){tick(l,"sensor_read");tick(l,"class_index");let x=rows[i][k];if(!by.has(x))by.set(x,[]);by.get(x).push(i);tick(l,"class_membership_write")}for(const g of by.values()){tick(l,"class_visit");if(g.length>1)groups.push(g)}}
 else{let eq=Array.from({length:n},(_,i)=>[i]);for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){tick(l,"sensor_read",2);tick(l,"pair_comparison");if(rows[i][k]===rows[j][k]){eq[i].push(j);eq[j].push(i);tick(l,"class_membership_write",2)}}let seen=new Set();for(let i=0;i<n;i++){tick(l,"class_index");if(seen.has(i))continue;for(let j of eq[i]){tick(l,"class_membership_write");seen.add(j)}if(eq[i].length>1)groups.push(eq[i])}}
 B.push(groups)}
 const b=arm==="A"?null:B;
 active.bytes=b?2*(2+m+b.reduce((s,g)=>s+g.reduce((a,c)=>a+1+c.length,0),0)):2*(2+n*m);
 function index(l){let a=Array.from({length:m},()=>Array(n).fill(-1));for(let k=0;k<m;k++){for(let z=0;z<b[k].length;z++){tick(l,"class_visit");if(b[k][z].length<2)throw Error("short class");for(let i of b[k][z]){tick(l,"class_member_check");if(!Number.isInteger(i)||i<0||i>=n||a[k][i]!==-1)throw Error("invalid member");a[k][i]=z;tick(l,"class_membership_write")}}for(let i=0;i<n;i++){tick(l,"complement_index");if(a[k][i]===-1)a[k][i]=b[k].length+i}}return a}
 if(b){l=active.validation;let idx=index(l);for(let k=0;k<m;k++)for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){tick(l,"source_sensor_read",2);tick(l,"source_pair_comparison");tick(l,"source_membership_test");if((rows[i][k]===rows[j][k])!==(idx[k][i]===idx[k][j]))throw Error("source mismatch")}}
 function graph(perm,idx,l){const g=Array.from({length:n},()=>[]),ind=Array(n).fill(0),kmap=Array(n);let probes=0;for(let [i,ks] of plan){tick(l,"plan_index");kmap[i]=ks}
 for(let p=0;p<n;p++){let i=perm[p],ks=kmap[i];for(let k of ks){tick(l,"reference_acquisition_simulated");tick(l,"probe_replay_simulated");probes++}for(let q=0;q<n;q++){if(p===q)continue;tick(l,"validation_edge_check");let ok=true,j=perm[q];for(let k of ks){if(idx){tick(l,"class_index",2);tick(l,"class_equality");if(idx[k][i]!==idx[k][j]){ok=false;break}}else{tick(l,"validation_sensor_read",2);tick(l,"validation_equality");if(rows[i][k]!==rows[j][k]){ok=false;break}}}if(ok){tick(l,"edge_insert");g[p].push(q);ind[q]++}}}
 let todo=[],seen=0;for(let i=0;i<n;i++){tick(l,"graph_vertex_check");if(ind[i]===0)todo.push(i)}while(todo.length){let i=todo.pop();seen++;tick(l,"graph_vertex_visit");for(let j of g[i]){tick(l,"graph_edge_visit");if(--ind[j]===0)todo.push(j)}}return {g,seen,probes}}
 for(let k=0;k<Q;k++){let q={k,service:{},oracle:{},comparison:{},status:"in_progress"};active.queries.push(q);let perm=Array.from({length:n},(_,i)=>(i+k)%n);tick(q.service,"transport_index",n);let x=graph(perm,b?index(q.service):null,q.service),y=graph(perm,null,q.oracle);for(let i=0;i<n;i++){tick(q.comparison,"adjacency_length");if(x.g[i].length!==y.g[i].length)throw Error("edge length");for(let j=0;j<x.g[i].length;j++){tick(q.comparison,"adjacency_entry");if(x.g[i][j]!==y.g[i][j])throw Error("edge mismatch")}}if(x.seen!==n||y.seen!==n||x.probes!==r*(w?11:12)+r-1||x.probes!==y.probes)throw Error("certificate mismatch");q.probes=x.probes;q.edges=x.g.reduce((s,g)=>s+g.length,0);q.status="pass"}
 active.status="pass";active=null;
}
let error=null;try{for(let w=0;w<2;w++)for(let arm of ["A","Bscan","Bpair"])work(w,4,1,arm);for(let arm of ["A","Bscan","Bpair"])work(0,2,16,arm)}catch(e){error=String(e);if(active)active.status="stopped"}
return {prior,precharge,total,cumulative:prior+total,remaining:cap-prior-total,cases,error}
}
console.log(JSON.stringify(run(),null,2));
```
