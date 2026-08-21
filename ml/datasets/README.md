# IoT Guardian ML Datasets

IoT Guardian is designed to work with IoT network traffic datasets.

Recommended public datasets:

- BoT-IoT
- IoT-23
- CIC-IDS / CICIoT
- Public IoT intrusion datasets

## Required feature format

The training pipeline expects network-flow features such as:

- flow_duration
- packet_count
- bytes_sent
- bytes_received
- connection_count
- destination_count

Optional columns:

- device_type
- label

## Example

```text
flow_duration,packet_count,bytes_sent,bytes_received,connection_count,destination_count,device_type,label
10,120,5000,3000,8,3,smart_camera,normal
15,150,6000,4000,10,4,smart_tv,normal
80,1800,80000,12000,150,30,smart_camera,attack