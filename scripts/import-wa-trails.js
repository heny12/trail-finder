#!/usr/bin/env node

/**
 * Import Washington Trails Data
 * 
 * This script imports trail data from Washington state sources into the database.
 * You can customize the data source and processing logic as needed.
 */

import { PrismaClient } from '@prisma/client'
import { promises as fs } from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const prisma = new PrismaClient()

// Configuration
const CONFIG = {
  // Add your data source configuration here
  dataSource: {
    // Example: path to your data file
    // filePath: './data/wa-trails.json',
    // Example: API endpoint
    // apiUrl: 'https://api.example.com/wa-trails',
  },
  // Batch processing configuration
  batchSize: 100,
  // Logging configuration
  verbose: true,
}

// Define trails that should be combined
const COMBINED_TRAILS = {
  'burke-gilman': {
    displayName: 'Burke-Gilman Trail',
    acceptableNames: [
      'Burke-Gilman Trail',
      'Burke-Gilman Trail connector',
      'Burke-Gilman Trail - Seattle',
      'Burke-Gilman Trail Site Trails',
    ],
    segments: []
  },
  'wonderland-trail': {
    displayName: 'Wonderland',
    acceptableNames: [
      'Wonderland',
    ],
    segments: []
  },
  'pioneer-park-trail': {
    displayName: 'Pioneer Park Trail',
    acceptableNames: [
      'Pioneer Park Trail',
    ],
    segments: []
  },
  'bennington-lake-trail': {
    displayName: 'Bennington Lake Trail',
    acceptableNames: [
      'Bennington Lake Trail',
    ],
    segments: []
  },
  'sehome-hill-arboretum': {
    displayName: 'Sehome Hill Arboretum',
    acceptableNames: [
      'Sehome Hill Arboretum',
    ],
    segments: []
  },
  'obstruction-point-deer-park': {
    displayName: 'Obstruction Point-Deer Park Trail',
    acceptableNames: [
      'Obstruction Point-Deer Park Trail',
    ],
    segments: []
  },
  'jackson-pass': {
    displayName: 'Jackson Pass Trail',
    acceptableNames: [
      'Jackson Pass Trail',
    ],
    segments: []
  },
  'elwha-river': {
    displayName: 'Elwha River Trail',
    acceptableNames: [
      'Elwha River Trail',
    ],
    segments: []
  },
  'dash-point': {
    displayName: 'Dash Point Trails',
    acceptableNames: [
      'Dash Point Trails',
    ],
    segments: []
  },
  'prairie-line': {
    displayName: 'Prairie Line Trail',
    acceptableNames: [
      'Prairie Line Trail',
    ],
    segments: []
  },
  'viking-park': {
    displayName: 'Viking Park',
    acceptableNames: [
      'Viking Park',
    ],
    segments: []
  },
  'ez-valley-connector': {
    displayName: 'EZ Valley Connector',
    acceptableNames: [
      'EZ Valley Connector',
    ],
    segments: []
  },
  'black-mountain-horse': {
    displayName: 'Black Mountain Horse Trail',
    acceptableNames: [
      'Black Mountain Horse Trail',
    ],
    segments: []
  },
  'hannegan': {
    displayName: 'Hannegan',
    acceptableNames: [
      'Hannegan',
    ],
    segments: []
  },
  'ginkgo-petrified-forest': {
    displayName: 'Ginkgo Petrified Forest Trails',
    acceptableNames: [
      'Ginkgo Petrified Forest Trails',
    ],
    segments: []
  },
  'high-divide': {
    displayName: 'High Divide Trail',
    acceptableNames: [
      'High Divide Trail',
    ],
    segments: []
  },
  'unofficial-trails-private': {
    displayName: 'Unofficial Trails-Private',
    acceptableNames: [
      'Unofficial Trails-Private',
    ],
    segments: []
  },
  'burnt-bridge-creek': {
    displayName: 'Burnt Bridge Creek School Park',
    acceptableNames: [
      'Burnt Bridge Creek School Park',
    ],
    segments: []
  },
  'willapa-hills': {
    displayName: 'Willapa Hills State Park Trail',
    acceptableNames: [
      'Willapa Hills State Park Trail',
    ],
    segments: []
  },
  'medical-lake': {
    displayName: 'Medical Lake Access',
    acceptableNames: [
      'Medical Lake Access',
    ],
    segments: []
  },
  'wallace-falls': {
    displayName: 'Wallace Falls',
    acceptableNames: [
      'Wallace Falls',
    ],
    segments: []
  },
  'beebe-bridge': {
    displayName: 'Beebe Bridge Park',
    acceptableNames: [
      'Beebe Bridge Park',
    ],
    segments: []
  },
  'priest-point': {
    displayName: 'Priest Point Park Trail',
    acceptableNames: [
      'Priest Point Park Trail',
    ],
    segments: []
  },
  'little-si': {
    displayName: 'Little Si',
    acceptableNames: [
      'Little Si',
    ],
    segments: []
  },
  'hoh-river': {
    displayName: 'Hoh River Trail',
    acceptableNames: [
      'Hoh River Trail',
    ],
    segments: []
  },
  'middle-fork-snoqualmie': {
    displayName: 'Middle Fork Snoqualmie Natural Area Trails',
    acceptableNames: [
      'Middle Fork Snoqualmie Natural Area Trails',
    ],
    segments: []
  },
  'teneriffe': {
    displayName: 'Teneriffe',
    acceptableNames: [
      'Teneriffe',
    ],
    segments: []
  },
  '84-north': {
    displayName: '84 North',
    acceptableNames: [
      '84 North',
    ],
    segments: []
  },
  'schaefer-lake': {
    displayName: 'Schaefer Lake',
    acceptableNames: [
      'Schaefer Lake',
    ],
    segments: []
  },
  'pats': {
    displayName: "Pat's",
    acceptableNames: [
      "Pat's",
    ],
    segments: []
  },
  'interurban': {
    displayName: 'Interurban Trail',
    acceptableNames: [
      'Interurban Trail',
    ],
    segments: []
  },
  'marymere-falls': {
    displayName: 'Marymere Falls Loop',
    acceptableNames: [
      'Marymere Falls Loop',
    ],
    segments: []
  },
  'water-ditch': {
    displayName: 'Water Ditch',
    acceptableNames: [
      'Water Ditch',
    ],
    segments: []
  },
  'washougal-river': {
    displayName: 'Washougal River Greenway',
    acceptableNames: [
      'Washougal River Greenway',
    ],
    segments: []
  },
  'raymond-shaffer': {
    displayName: 'Raymond Shaffer Park',
    acceptableNames: [
      'Raymond Shaffer Park',
    ],
    segments: []
  },
  'sunnyland': {
    displayName: 'Sunnyland Neighborhood Park',
    acceptableNames: [
      'Sunnyland Neighborhood Park',
    ],
    segments: []
  },
  'beam-me-up-scotty': {
    displayName: 'Beam Me Up Scotty',
    acceptableNames: [
      'Beam Me Up Scotty',
    ],
    segments: []
  },
  'north-fork-quinault': {
    displayName: 'North Fork Quinault River Trail',
    acceptableNames: [
      'North Fork Quinault River Trail',
    ],
    segments: []
  },
  'spaghetti-tracks': {
    displayName: 'Spaghetti Tracks',
    acceptableNames: [
      'Spaghetti Tracks',
    ],
    segments: []
  },
  'cresap': {
    displayName: 'Cresap',
    acceptableNames: [
      'Cresap',
    ],
    segments: []
  },
  'mima-mounds': {
    displayName: 'Mima Mounds Nature Trail',
    acceptableNames: [
      'Mima Mounds Nature Trail',
    ],
    segments: []
  },
  'orando-river': {
    displayName: 'Orando River Park',
    acceptableNames: [
      'Orando River Park',
    ],
    segments: []
  },
  'harbor-view': {
    displayName: 'Harbor View Park Trail',
    acceptableNames: [
      'Harbor View Park Trail',
    ],
    segments: []
  },
  'taylor-mountain': {
    displayName: 'Taylor Mountain Trails',
    acceptableNames: [
      'Taylor Mountain Trails',
    ],
    segments: []
  },
  'lions-park-north': {
    displayName: 'Lions Park North',
    acceptableNames: [
      'Lions Park North',
    ],
    segments: []
  },
  'lower-josephine-lake': {
    displayName: 'Lower Josephine Lake',
    acceptableNames: [
      'Lower Josephine Lake',
    ],
    segments: []
  },
  'esther-short': {
    displayName: 'Esther Short',
    acceptableNames: [
      'Esther Short',
    ],
    segments: []
  },
  'galbraith': {
    displayName: 'Galbraith (County)',
    acceptableNames: [
      'Galbraith (County)',
    ],
    segments: []
  },
  'wolf-trail': {
    displayName: 'Wolf Trail',
    acceptableNames: [
      'Wolf Trail',
    ],
    segments: []
  },
  'douglas-park': {
    displayName: 'Douglas Park',
    acceptableNames: [
      'Douglas Park',
    ],
    segments: []
  },
  'oak-grove': {
    displayName: 'Oak Grove Park',
    acceptableNames: [
      'Oak Grove Park',
    ],
    segments: []
  },
  'whitetail': {
    displayName: 'Whitetail Trail',
    acceptableNames: [
      'Whitetail Trail',
    ],
    segments: []
  },
  'field': {
    displayName: 'Field',
    acceptableNames: [
      'Field',
    ],
    segments: []
  },
  'azalea-park': {
    displayName: 'Azalea Park Trails',
    acceptableNames: [
      'Azalea Park Trails',
    ],
    segments: []
  },
  'freeway-park': {
    displayName: 'Freeway Park Trails',
    acceptableNames: [
      'Freeway Park Trails',
    ],
    segments: []
  },
  'sergeant-brad-crawford': {
    displayName: 'Sergeant Brad Crawford Park',
    acceptableNames: [
      'Sergeant Brad Crawford Park',
    ],
    segments: []
  },
  'columbia-renaissance': {
    displayName: 'Columbia Renaissance',
    acceptableNames: [
      'Columbia Renaissance',
    ],
    segments: []
  },
  'huffman-peak': {
    displayName: 'Huffman Peak',
    acceptableNames: [
      'Huffman Peak',
    ],
    segments: []
  },
  'twin-peaks': {
    displayName: 'Twin Peaks',
    acceptableNames: [
      'Twin Peaks',
    ],
    segments: []
  },
  'apple-cup': {
    displayName: 'Apple Cup Loop',
    acceptableNames: [
      'Apple Cup Loop',
    ],
    segments: []
  },
  'northridge-park': {
    displayName: 'Northridge Park',
    acceptableNames: [
      'Northridge Park',
    ],
    segments: []
  },
  'harstine-island': {
    displayName: 'Harstine Island Trails',
    acceptableNames: [
      'Harstine Island Trails',
    ],
    segments: []
  },
  'american-camp': {
    displayName: 'American Camp - Cattle Point Trails',
    acceptableNames: [
      'American Camp - Cattle Point Trails',
    ],
    segments: []
  },
  'julianna-park': {
    displayName: 'Julianna Park',
    acceptableNames: [
      'Julianna Park',
    ],
    segments: []
  },
  'frenchmans-bar': {
    displayName: 'Frenchmans Bar',
    acceptableNames: [
      'Frenchmans Bar',
    ],
    segments: []
  },
  'waypoint-park': {
    displayName: 'Waypoint Park',
    acceptableNames: [
      'Waypoint Park',
    ],
    segments: []
  },
  'vista-meadows': {
    displayName: 'Vista Meadows Park',
    acceptableNames: [
      'Vista Meadows Park',
    ],
    segments: []
  },
  '58': {
    displayName: '58',
    acceptableNames: [
      '58',
    ],
    segments: []
  },
  'dockton-forest': {
    displayName: 'Dockton Forest Trails',
    acceptableNames: [
      'Dockton Forest Trails',
    ],
    segments: []
  },
  'north-fork-skokomish': {
    displayName: 'North Fork Skokomish River Trail',
    acceptableNames: [
      'North Fork Skokomish River Trail',
    ],
    segments: []
  },
  'tolt-river': {
    displayName: 'Tolt River - John MacDonald Park Private Trails',
    acceptableNames: [
      'Tolt River - John MacDonald Park Private Trails',
    ],
    segments: []
  },
  'barkley-greenway': {
    displayName: 'Barkley Greenway & Trail',
    acceptableNames: [
      'Barkley Greenway & Trail',
    ],
    segments: []
  },
  'six-ridge': {
    displayName: 'Six Ridge Primitive Trail',
    acceptableNames: [
      'Six Ridge Primitive Trail',
    ],
    segments: []
  },
  '260': {
    displayName: '260',
    acceptableNames: [
      '260',
    ],
    segments: []
  },
  'twisty-turvey': {
    displayName: 'Twisty Turvey',
    acceptableNames: [
      'Twisty Turvey',
    ],
    segments: []
  },
  'old-hoypus': {
    displayName: 'Old Hoypus Hill Logging Road',
    acceptableNames: [
      'Old Hoypus Hill Logging Road',
    ],
    segments: []
  },
  'lewis-and-clark': {
    displayName: 'Lewis and Clark',
    acceptableNames: [
      'Lewis and Clark',
    ],
    segments: []
  },
  'high-school': {
    displayName: 'High School Trail',
    acceptableNames: [
      'High School Trail',
    ],
    segments: []
  },
  'wrangler-connection': {
    displayName: 'Wrangler Connection',
    acceptableNames: [
      'Wrangler Connection',
    ],
    segments: []
  },
  'east-plateau': {
    displayName: 'East Plateau Trail',
    acceptableNames: [
      'East Plateau Trail',
    ],
    segments: []
  },
  'walmart-brookside': {
    displayName: 'Walmart to Brookside HOA Park Trail',
    acceptableNames: [
      'Walmart to Brookside HOA Park Trail',
    ],
    segments: []
  },
  'grand-pass': {
    displayName: 'Grand Pass Trail',
    acceptableNames: [
      'Grand Pass Trail',
    ],
    segments: []
  },
  'schafer': {
    displayName: 'Schafer Trails',
    acceptableNames: [
      'Schafer Trails',
    ],
    segments: []
  },
  'washington-park': {
    displayName: 'Washington Park Arboretum Trails',
    acceptableNames: [
      'Washington Park Arboretum Trails',
    ],
    segments: []
  },
  'huckleberry': {
    displayName: 'Huckleberry Loop',
    acceptableNames: [
      'Huckleberry Loop',
    ],
    segments: []
  },
  'provenance': {
    displayName: 'Provenance Loop Trail',
    acceptableNames: [
      'Provenance Loop Trail',
    ],
    segments: []
  },
  'porter': {
    displayName: 'Porter',
    acceptableNames: [
      'Porter',
    ],
    segments: []
  },
  'white-river': {
    displayName: 'White River Trail',
    acceptableNames: [
      'White River Trail',
    ],
    segments: []
  },
  'civic-athletic': {
    displayName: 'Civic Athletic Complex',
    acceptableNames: [
      'Civic Athletic Complex',
    ],
    segments: []
  },
  'ups-and-downs': {
    displayName: 'Ups and Downs',
    acceptableNames: [
      'Ups and Downs',
    ],
    segments: []
  },
  'east-lake-sammamish': {
    displayName: 'East Lake Sammamish Trail',
    acceptableNames: [
      'East Lake Sammamish Trail',
    ],
    segments: []
  },
  'blandford-canyon': {
    displayName: 'Blandford Canyon',
    acceptableNames: [
      'Blandford Canyon',
    ],
    segments: []
  },
  'northshore-athletic': {
    displayName: 'Northshore Athletic Fields Trails',
    acceptableNames: [
      'Northshore Athletic Fields Trails',
    ],
    segments: []
  },
  'soaring-eagle': {
    displayName: 'Soaring Eagle Regional Park Private Trails',
    acceptableNames: [
      'Soaring Eagle Regional Park Private Trails',
    ],
    segments: []
  },
  'miller-peninsula': {
    displayName: 'Miller Peninsula Trails',
    acceptableNames: [
      'Miller Peninsula Trails',
    ],
    segments: []
  },
  'jason-lee': {
    displayName: 'Jason Lee Middle School Park',
    acceptableNames: [
      'Jason Lee Middle School Park',
    ],
    segments: []
  },
  'marymoor-bellevue': {
    displayName: 'Marymoor Bellevue Ballfield Complex Trails',
    acceptableNames: [
      'Marymoor Bellevue Ballfield Complex Trails',
    ],
    segments: []
  },
  'easy-peasy': {
    displayName: 'Easy Peasy',
    acceptableNames: [
      'Easy Peasy',
    ],
    segments: []
  },
  'nisqually': {
    displayName: 'Nisqually Trails',
    acceptableNames: [
      'Nisqually Trails',
    ],
    segments: []
  },
  'twin-harbors': {
    displayName: 'Twin Harbors Trails',
    acceptableNames: [
      'Twin Harbors Trails',
    ],
    segments: []
  },
  'backbone-ridge': {
    displayName: 'Backbone Ridge',
    acceptableNames: [
      'Backbone Ridge',
    ],
    segments: []
  },
  'alta-lake': {
    displayName: 'Alta Lake',
    acceptableNames: [
      'Alta Lake',
    ],
    segments: []
  },
  'all-ages': {
    displayName: 'All Ages Trail',
    acceptableNames: [
      'All Ages Trail',
    ],
    segments: []
  },
  'anderson-lake': {
    displayName: 'Anderson Lake Trails',
    acceptableNames: [
      'Anderson Lake Trails',
    ],
    segments: []
  },
  '87': {
    displayName: '87',
    acceptableNames: [
      '87',
    ],
    segments: []
  },
  'paradise-point': {
    displayName: 'Paradise Point',
    acceptableNames: [
      'Paradise Point',
    ],
    segments: []
  },
  'wallulla-horse': {
    displayName: 'Wallulla Horse Trail',
    acceptableNames: [
      'Wallulla Horse Trail',
    ],
    segments: []
  },
  'snaggle-tooth': {
    displayName: 'Snaggle Tooth Trail',
    acceptableNames: [
      'Snaggle Tooth Trail',
    ],
    segments: []
  },
  'green-river': {
    displayName: 'Green River Natural Area Trails',
    acceptableNames: [
      'Green River Natural Area Trails',
    ],
    segments: []
  },
  'endeavour': {
    displayName: 'Endeavour School Park',
    acceptableNames: [
      'Endeavour School Park',
    ],
    segments: []
  },
  'high-ridge': {
    displayName: 'High Ridge Nature Trail',
    acceptableNames: [
      'High Ridge Nature Trail',
    ],
    segments: []
  },
  'crosscut': {
    displayName: 'Crosscut',
    acceptableNames: [
      'Crosscut',
    ],
    segments: []
  },
  'mainline': {
    displayName: 'Mainline Trail',
    acceptableNames: [
      'Mainline Trail',
    ],
    segments: []
  },
  'spencer-spit': {
    displayName: 'Spencer Spit Trails',
    acceptableNames: [
      'Spencer Spit Trails',
    ],
    segments: []
  },
  'springbrook': {
    displayName: 'Springbrook Trail',
    acceptableNames: [
      'Springbrook Trail',
    ],
    segments: []
  },
  'alw': {
    displayName: 'ALW Trails',
    acceptableNames: [
      'ALW Trails',
    ],
    segments: []
  },
  'obstruction-pass': {
    displayName: 'Obstruction Pass',
    acceptableNames: [
      'Obstruction Pass',
    ],
    segments: []
  },
  'upper-raging-river': {
    displayName: 'Upper Raging River Forest Trails',
    acceptableNames: [
      'Upper Raging River Forest Trails',
    ],
    segments: []
  },
  'manchester': {
    displayName: 'Manchester Trails',
    acceptableNames: [
      'Manchester Trails',
    ],
    segments: []
  },
  'puget-power': {
    displayName: 'Puget Power',
    acceptableNames: [
      'Puget Power',
    ],
    segments: []
  },
  'cappys': {
    displayName: "Cappy's Trails",
    acceptableNames: [
      "Cappy's Trails",
    ],
    segments: []
  },
  'meadow-lark': {
    displayName: 'Meadow Lark',
    acceptableNames: [
      'Meadow Lark',
    ],
    segments: []
  },
  'once-upon-a-time': {
    displayName: 'Once Upon A Time',
    acceptableNames: [
      'Once Upon A Time',
    ],
    segments: []
  },
  'tight-and-twisty': {
    displayName: 'Tight and Twisty',
    acceptableNames: [
      'Tight and Twisty',
    ],
    segments: []
  },
  'firebreak': {
    displayName: 'Firebreak',
    acceptableNames: [
      'Firebreak',
    ],
    segments: []
  },
  'post-point': {
    displayName: 'Post Point Treatment Plant Open Space',
    acceptableNames: [
      'Post Point Treatment Plant Open Space',
    ],
    segments: []
  },
  '89': {
    displayName: '89',
    acceptableNames: [
      '89',
    ],
    segments: []
  },
  'st-helens': {
    displayName: 'St Helens Park',
    acceptableNames: [
      'St Helens Park',
    ],
    segments: []
  },
  'west-tiger': {
    displayName: 'West Tiger Mountain NRCA Trails',
    acceptableNames: [
      'West Tiger Mountain NRCA Trails',
    ],
    segments: []
  },
  'dogwood': {
    displayName: 'Dogwood Park',
    acceptableNames: [
      'Dogwood Park',
    ],
    segments: []
  },
  'jacks': {
    displayName: "Jack's",
    acceptableNames: [
      "Jack's",
    ],
    segments: []
  },
  'decatur-woods': {
    displayName: 'decatur woods',
    acceptableNames: [
      'decatur woods',
    ],
    segments: []
  },
  'pacific-view': {
    displayName: 'Pacific View Open Space',
    acceptableNames: [
      'Pacific View Open Space',
    ],
    segments: []
  },
  'twizzler': {
    displayName: 'Twizzler',
    acceptableNames: [
      'Twizzler',
    ],
    segments: []
  },
  'deception-pass': {
    displayName: 'Deception Pass Trails',
    acceptableNames: [
      'Deception Pass Trails',
    ],
    segments: []
  },
  'camano-ridge': {
    displayName: 'Camano Ridge Secondary Loop 1',
    acceptableNames: [
      'Camano Ridge Secondary Loop 1',
    ],
    segments: []
  },
  'timber-tamer': {
    displayName: 'Timber Tamer',
    acceptableNames: [
      'Timber Tamer',
    ],
    segments: []
  },
  'pacific-crest': {
    displayName: 'Pacific Crest National Scenic Trail',
    acceptableNames: [
      'Pacific Crest National Scenic Trail',
      'Pacific Crest Trail - 2000',
      'Pacific Crest Trail',
      'Pacific Crest Bypass'
    ],
    segments: []
  },
  'ellsworth': {
    displayName: 'Ellsworth School',
    acceptableNames: [
      'Ellsworth School',
    ],
    segments: []
  },
  'bells-mountain': {
    displayName: 'Bells Mountain Trail',
    acceptableNames: [
      'Bells Mountain Trail',
    ],
    segments: []
  },
  'brooks-memorial': {
    displayName: 'Brooks Memorial',
    acceptableNames: [
      'Brooks Memorial',
    ],
    segments: []
  },
  'lake-isabella': {
    displayName: 'Lake Isabella Trails',
    acceptableNames: [
      'Lake Isabella Trails',
    ],
    segments: []
  },
  'douglas-carter-fisher': {
    displayName: 'Douglas Carter Fisher Park',
    acceptableNames: [
      'Douglas Carter Fisher Park',
    ],
    segments: []
  },
  'nolte': {
    displayName: 'Nolte Trails',
    acceptableNames: [
      'Nolte Trails',
    ],
    segments: []
  },
  'yakima-greenway': {
    displayName: 'Yakima Greenway',
    acceptableNames: [
      'Yakima Greenway',
    ],
    segments: []
  },
  'west-fork-dosewallips': {
    displayName: 'West Fork Dosewallips River Trail',
    acceptableNames: [
      'West Fork Dosewallips River Trail',
    ],
    segments: []
  },
  'multi-use-paths': {
    displayName: 'Multi-Use Paths',
    acceptableNames: [
      'Multi-Use Paths',
    ],
    segments: []
  },
  'nbhd-connectors': {
    displayName: 'Nbhd Connectors-Street',
    acceptableNames: [
      'Nbhd Connectors-Street',
    ],
    segments: []
  },
  '304': {
    displayName: '304',
    acceptableNames: [
      '304',
    ],
    segments: []
  },
  'usfs-789': {
    displayName: 'USFS#789',
    acceptableNames: [
      'USFS#789',
    ],
    segments: []
  },
  'ruston-way': {
    displayName: 'Ruston Way Esplanade',
    acceptableNames: [
      'Ruston Way Esplanade',
    ],
    segments: []
  },
  'poo-poo-point': {
    displayName: 'Poo Poo Point',
    acceptableNames: [
      'Poo Poo Point',
    ],
    segments: []
  },
  'west-seattle-bridge': {
    displayName: 'West Seattle Bridge Trail',
    acceptableNames: [
      'West Seattle Bridge Trail',
    ],
    segments: []
  },
  'ravensdale-retreat': {
    displayName: 'Ravensdale Retreat Natural Area Trails',
    acceptableNames: [
      'Ravensdale Retreat Natural Area Trails',
    ],
    segments: []
  },
  'fouts': {
    displayName: 'Fouts Neighborhood Park',
    acceptableNames: [
      'Fouts Neighborhood Park',
    ],
    segments: []
  },
  'red-line': {
    displayName: 'Red Line',
    acceptableNames: [
      'Red Line',
    ],
    segments: []
  },
  'little-washougal': {
    displayName: 'Little Washougal Trail',
    acceptableNames: [
      'Little Washougal Trail',
    ],
    segments: []
  },
  'elizabeth-park': {
    displayName: 'Elizabeth Park',
    acceptableNames: [
      'Elizabeth Park',
    ],
    segments: []
  },
  'ridge-line': {
    displayName: 'Ridge Line',
    acceptableNames: [
      'Ridge Line',
    ],
    segments: []
  },
  'chief-sealth': {
    displayName: 'Chief Sealth Trail',
    acceptableNames: [
      'Chief Sealth Trail',
    ],
    segments: []
  },
  'central-park-issaquah': {
    displayName: 'Central Park - Issaquah Trails',
    acceptableNames: [
      'Central Park - Issaquah Trails',
    ],
    segments: []
  },
  'kettles': {
    displayName: 'Kettles',
    acceptableNames: [
      'Kettles',
    ],
    segments: []
  },
  'usfs-1256': {
    displayName: 'USFS#1256',
    acceptableNames: [
      'USFS#1256',
    ],
    segments: []
  },
  'leverich': {
    displayName: 'Leverich',
    acceptableNames: [
      'Leverich',
    ],
    segments: []
  },
  'three-corner-rock': {
    displayName: 'Three Corner Rock Trail',
    acceptableNames: [
      'Three Corner Rock Trail',
    ],
    segments: []
  },
  'north-creek': {
    displayName: 'North Creek Trail',
    acceptableNames: [
      'North Creek Trail',
    ],
    segments: []
  },
  'waddell-basin': {
    displayName: 'Waddell Basin East',
    acceptableNames: [
      'Waddell Basin East',
    ],
    segments: []
  },
  '46': {
    displayName: '46',
    acceptableNames: [
      '46',
    ],
    segments: []
  },
  'point-defiance-triangle': {
    displayName: 'Point Defiance - Traingle Inner Loop',
    acceptableNames: [
      'Point Defiance - Traingle Inner Loop',
    ],
    segments: []
  },
  '55': {
    displayName: '55',
    acceptableNames: [
      '55',
    ],
    segments: []
  },
  'hummel-lake': {
    displayName: 'San Juan County Land Bank - Hummel Lake Preserve Trails',
    acceptableNames: [
      'San Juan County Land Bank - Hummel Lake Preserve Trails',
    ],
    segments: []
  },
  'battle-ground': {
    displayName: 'Battle Ground Trails',
    acceptableNames: [
      'Battle Ground Trails',
    ],
    segments: []
  },
  'magnolia-connector': {
    displayName: 'Magnolia Connector',
    acceptableNames: [
      'Magnolia Connector',
    ],
    segments: []
  },
  'sunset-lodge': {
    displayName: 'Sunset Lodge Recreational Trail',
    acceptableNames: [
      'Sunset Lodge Recreational Trail',
    ],
    segments: []
  },
  'discovery-historic': {
    displayName: 'Discovery Historic Loop',
    acceptableNames: [
      'Discovery Historic Loop',
    ],
    segments: []
  },
  'tahuya-lookout': {
    displayName: 'Tahuya Lookout Rd',
    acceptableNames: [
      'Tahuya Lookout Rd',
    ],
    segments: []
  },
  'al-davis': {
    displayName: 'Al Davis',
    acceptableNames: [
      'Al Davis',
    ],
    segments: []
  },
  'eisenhower': {
    displayName: 'Eisenhower School Park',
    acceptableNames: [
      'Eisenhower School Park',
    ],
    segments: []
  },
  'frog-holler': {
    displayName: 'Frog Holler Forest Trails',
    acceptableNames: [
      'Frog Holler Forest Trails',
    ],
    segments: []
  },
  'ardmore': {
    displayName: 'Ardmore Park Trails',
    acceptableNames: [
      'Ardmore Park Trails',
    ],
    segments: []
  },
  'humes-ranch': {
    displayName: 'Humes Ranch Loop Trail',
    acceptableNames: [
      'Humes Ranch Loop Trail',
    ],
    segments: []
  },
  'sol-duc': {
    displayName: 'Sol Duc River Trail',
    acceptableNames: [
      'Sol Duc River Trail',
    ],
    segments: []
  },
  'edgewater': {
    displayName: 'Edgewater Park Wetlands',
    acceptableNames: [
      'Edgewater Park Wetlands',
    ],
    segments: []
  },
  'chehalis-western': {
    displayName: 'Chehalis Western Trail',
    acceptableNames: [
      'Chehalis Western Trail',
    ],
    segments: []
  },
  'hj-biddle': {
    displayName: 'H J Biddle Nature Preserve',
    acceptableNames: [
      'H J Biddle Nature Preserve',
    ],
    segments: []
  },
  'manzanita': {
    displayName: 'Manzanita Trail',
    acceptableNames: [
      'Manzanita Trail',
    ],
    segments: []
  },
  'dirty-harry': {
    displayName: 'Dirty Harry',
    acceptableNames: [
      'Dirty Harry',
    ],
    segments: []
  },
  'klipsun': {
    displayName: 'Klipsun',
    acceptableNames: [
      'Klipsun',
    ],
    segments: []
  },
  '27': {
    displayName: '27',
    acceptableNames: [
      '27',
    ],
    segments: []
  },
  'ike-kinswa': {
    displayName: 'Ike Kinswa Trails',
    acceptableNames: [
      'Ike Kinswa Trails',
    ],
    segments: []
  },
  'plummer': {
    displayName: 'Plummer',
    acceptableNames: [
      'Plummer',
    ],
    segments: []
  },
  'upper-wolf': {
    displayName: 'Upper Wolf Trail System',
    acceptableNames: [
      'Upper Wolf Trail System',
    ],
    segments: []
  },
  'briscoe': {
    displayName: 'Briscoe Park Trails',
    acceptableNames: [
      'Briscoe Park Trails',
    ],
    segments: []
  },
  'point-defiance-rhododendron': {
    displayName: 'Point Defiance - Rhododendron Garden',
    acceptableNames: [
      'Point Defiance - Rhododendron Garden',
    ],
    segments: []
  },
  'kingfisher': {
    displayName: 'Kingfisher Trail',
    acceptableNames: [
      'Kingfisher Trail',
    ],
    segments: []
  },
  'aldwell': {
    displayName: 'Aldwell Nature Trail',
    acceptableNames: [
      'Aldwell Nature Trail',
    ],
    segments: []
  },
  'happy-valley': {
    displayName: 'Happy Valley Neighborhood Park',
    acceptableNames: [
      'Happy Valley Neighborhood Park',
    ],
    segments: []
  },
  'usfs-2000': {
    displayName: 'USFS#2000',
    acceptableNames: [
      'USFS#2000',
    ],
    segments: []
  },
  'officers-quarters': {
    displayName: "Officer'S Quarters",
    acceptableNames: [
      "Officer'S Quarters",
    ],
    segments: []
  },
  'big-rock': {
    displayName: 'Big Rock Park',
    acceptableNames: [
      'Big Rock Park',
    ],
    segments: []
  },
  'cat-basin': {
    displayName: 'Cat Basin Primitive Trail',
    acceptableNames: [
      'Cat Basin Primitive Trail',
    ],
    segments: []
  },
  'unofficial-trails-public': {
    displayName: 'Unofficial Trails-Public Works',
    acceptableNames: [
      'Unofficial Trails-Public Works',
    ],
    segments: []
  },
  'hillcrest': {
    displayName: 'Hillcrest Park',
    acceptableNames: [
      'Hillcrest Park',
    ],
    segments: []
  },
  'kettle-view': {
    displayName: 'Kettle View',
    acceptableNames: [
      'Kettle View',
    ],
    segments: []
  },
  'oak-meadows': {
    displayName: 'Oak Meadows Park',
    acceptableNames: [
      'Oak Meadows Park',
    ],
    segments: []
  }
}

async function deleteAllTrails() {
  try {
    console.log("Deleting all existing trails...")
    await prisma.$executeRaw`TRUNCATE TABLE "Trail" CASCADE`
    console.log("Successfully deleted all trails")
  } catch (error) {
    console.error("Error deleting trails:", error)
    throw error
  }
}

async function importTrails() {
  try {
    console.log("Starting import process...")

    // Delete all existing trails first
    await deleteAllTrails()

    // Read and parse the GeoJSON file
    const geojsonPath = path.join(__dirname, '../data/wa_trails.geojson')
    const geojsonData = JSON.parse(await fs.readFile(geojsonPath, 'utf-8'))
    
    // First pass: collect segments for combined trails
    for (const feature of geojsonData.features) {
      const properties = feature.properties
      if (!properties) {
        console.warn('Feature has no properties:', feature)
        continue
      }

      const trailName = (properties.trail_name || properties.trail_alternate_name || '').trim()
      if (!trailName) {
        console.warn('Feature has no trail name:', properties)
        continue
      }
      
      // Check if this trail name matches any of our combined trails
      const matchingTrail = Object.values(COMBINED_TRAILS).find(trail => 
        trail.acceptableNames.some(name => 
          trailName.toLowerCase() === name.toLowerCase()
        )
      )
      
      if (matchingTrail) {
        matchingTrail.segments.push({
          properties,
          geometry: feature.geometry
        })
      }
    }

    // Process in batches to avoid memory issues
    const batchSize = CONFIG.batchSize
    for (let i = 0; i < geojsonData.features.length; i += batchSize) {
      const batch = geojsonData.features.slice(i, i + batchSize)
      
      // Process each feature in its own transaction
      for (const feature of batch) {
        const properties = feature.properties
        if (!properties) {
          console.warn('Feature has no properties:', feature)
          continue
        }

        const trailName = (properties.trail_name || properties.trail_alternate_name || '').trim()
        if (!trailName) {
          console.warn('Feature has no trail name:', properties)
          continue
        }

        const geometry = feature.geometry

        // Skip if this is a segment of a combined trail
        const isCombinedTrail = Object.values(COMBINED_TRAILS).some(trail => 
          trail.acceptableNames.some(name => 
            trailName.toLowerCase() === name.toLowerCase()
          )
        )
        
        if (isCombinedTrail) {
          continue
        }

        // Validate geometry
        if (
          !geometry ||
          typeof geometry !== 'object' ||
          !geometry.type ||
          !geometry.coordinates
        ) {
          console.warn('Invalid geometry for trail:', trailName)
          continue
        }

        try {
          await prisma.$executeRaw`
            INSERT INTO "Trail" (
              gid, status, url, name, description, "trailType", length,
              geometry, "petsAllowed", surface, condition, "primaryUse",
              hike, bike, ebike, "fourWheelDrive", atv, motorcycle,
              "crossCountrySki", "packAndSaddle", snowshoe, snowmobile,
              "dogSled", "managementAgency", "createdAt", "updatedAt"
            ) VALUES (
              ${properties.GlobalID},
              ${properties.trail_status},
              ${properties.informational_url},
              ${trailName},
              ${properties.comments},
              ${properties.trail_type},
              ${properties.segment_length_mi},
              ST_AsText(ST_SetSRID(ST_Force2D(ST_GeomFromGeoJSON(${JSON.stringify(geometry)})), 4326)),
              ${properties.pets_allowed === 'yes'},
              ${properties.trail_surface},
              ${properties.trail_condition},
              ${properties.primary_use},
              ${properties.hiking_walking === 'yes'},
              ${properties.bicycle === 'yes'},
              ${properties.e_bike === 'yes'},
              ${properties.fourwd === 'yes'},
              ${properties.atv === 'yes'},
              ${properties.motorcycle === 'yes'},
              ${properties.cross_country_ski === 'yes'},
              ${properties.pack_and_saddle === 'yes'},
              ${properties.snowshoe === 'yes'},
              ${properties.snowmobile === 'yes'},
              ${properties.dog_sled === 'yes'},
              ${properties.management_agency},
              NOW(),
              NOW()
            )
            ON CONFLICT (gid, name) DO NOTHING
          `
        } catch (err) {
          console.error(`Failed to insert trail: ${trailName}`, err)
        }
      }
      
      console.log(`Processed ${i + batch.length} of ${geojsonData.features.length} trails`)
    }

    // Insert combined trails
    for (const [trailKey, trailData] of Object.entries(COMBINED_TRAILS)) {
      if (trailData.segments.length === 0) {
        console.log(`No segments found for ${trailData.displayName}`)
        continue
      }

      // Combine geometries into a MultiLineString
      const combinedGeometry = {
        type: 'MultiLineString',
        coordinates: trailData.segments.map(segment => segment.geometry.coordinates)
      }

      // Sum up lengths
      const totalLength = trailData.segments.reduce((sum, segment) => 
        sum + (parseFloat(segment.properties.segment_length_mi) || 0), 0)

      // Use the first segment's properties as base
      const baseProperties = trailData.segments[0].properties

      try {
        await prisma.$executeRaw`
          INSERT INTO "Trail" (
            gid, status, url, name, description, "trailType", length,
            geometry, "petsAllowed", surface, condition, "primaryUse",
            hike, bike, ebike, "fourWheelDrive", atv, motorcycle,
            "crossCountrySki", "packAndSaddle", snowshoe, snowmobile,
            "dogSled", "managementAgency", "createdAt", "updatedAt"
          ) VALUES (
            ${baseProperties.GlobalID},
            ${baseProperties.trail_status},
            ${baseProperties.informational_url},
            ${trailData.displayName},
            ${baseProperties.comments},
            ${baseProperties.trail_type},
            ${totalLength},
            ST_AsText(ST_SetSRID(ST_Force2D(ST_GeomFromGeoJSON(${JSON.stringify(combinedGeometry)})), 4326)),
            ${baseProperties.pets_allowed === 'yes'},
            ${baseProperties.trail_surface},
            ${baseProperties.trail_condition},
            ${baseProperties.primary_use},
            ${baseProperties.hiking_walking === 'yes'},
            ${baseProperties.bicycle === 'yes'},
            ${baseProperties.e_bike === 'yes'},
            ${baseProperties.fourwd === 'yes'},
            ${baseProperties.atv === 'yes'},
            ${baseProperties.motorcycle === 'yes'},
            ${baseProperties.cross_country_ski === 'yes'},
            ${baseProperties.pack_and_saddle === 'yes'},
            ${baseProperties.snowshoe === 'yes'},
            ${baseProperties.snowmobile === 'yes'},
            ${baseProperties.dog_sled === 'yes'},
            ${baseProperties.management_agency},
            NOW(),
            NOW()
          )
          ON CONFLICT (gid, name) DO NOTHING
        `
        console.log(`Successfully inserted combined trail: ${trailData.displayName}`)
      } catch (err) {
        console.error(`Failed to insert combined trail: ${trailData.displayName}`, err)
      }
    }

    console.log("Import completed successfully")
  } catch (error) {
    console.error("Error during import:", error)
  } finally {
    await prisma.$disconnect()
  }
}

// Run the import
importTrails() 